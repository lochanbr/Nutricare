import asyncio
from collections.abc import Callable
import logging
from typing import Any, TypeVar

from google import genai
from google.genai import errors, types
import httpx
from pydantic import BaseModel, ValidationError

from app.core.config import Settings
from app.core.exceptions import ConfigurationError, ExternalServiceError

logger = logging.getLogger("nutricare.gemini")

ModelT = TypeVar("ModelT", bound=BaseModel)

LANGUAGE_NAMES = {
    "en": "English",
    "kn": "Kannada",
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "ml": "Malayalam",
}


class GeminiService:
    """Reusable asynchronous Google Gemini SDK wrapper managed via FastAPI lifespan."""

    def __init__(
        self,
        settings: Settings,
        client_factory: Callable[..., Any] | None = None,
    ) -> None:
        self._settings = settings
        self._client_factory = client_factory or genai.Client
        self._client: Any | None = None

    @property
    def is_configured(self) -> bool:
        return self._settings.has_gemini_api_key and bool(self._settings.gemini_default_model)

    @property
    def is_initialized(self) -> bool:
        return self._client is not None

    def initialize(self) -> None:
        """Create one reusable Gemini client if server API credentials are configured."""
        if not self._settings.has_gemini_api_key:
            logger.info("Gemini client skipped on startup: GEMINI_API_KEY is not configured.")
            self._client = None
            return

        if self._client is not None:
            return

        timeout_ms = max(1000, int(self._settings.gemini_timeout_seconds * 1000))
        self._client = self._client_factory(
            api_key=self._settings.gemini_api_key.get_secret_value(),
            http_options=types.HttpOptions(timeout=timeout_ms),
        )
        logger.info("Gemini client initialized (model_configured=%s).", bool(self._settings.gemini_default_model))

    async def aclose(self) -> None:
        """Cleanly close async and sync SDK transport resources on application shutdown."""
        client = self._client
        self._client = None
        if client is None:
            return

        try:
            aio_client = getattr(client, "aio", None)
            if aio_client is not None and callable(getattr(aio_client, "aclose", None)):
                await aio_client.aclose()
        except Exception as exc:  # pragma: no cover - defensive shutdown cleanup
            logger.warning("Gemini async client close warning type=%s", type(exc).__name__)

        try:
            if callable(getattr(client, "close", None)):
                client.close()
        except Exception as exc:  # pragma: no cover - defensive shutdown cleanup
            logger.warning("Gemini sync client close warning type=%s", type(exc).__name__)

    def _require_ready_client(self) -> Any:
        if not self._settings.has_gemini_api_key:
            raise ConfigurationError("AI generation service is not configured on the server.")
        if not self._settings.gemini_default_model:
            raise ConfigurationError("AI default model is not configured on the server.")
        if self._client is None:
            self.initialize()
        if self._client is None:
            raise ConfigurationError("AI generation client could not be initialized.")
        return self._client

    def _build_system_instruction(
        self,
        *,
        language: str,
        caller_instruction: str | None,
        structured: bool,
    ) -> str:
        lang_name = LANGUAGE_NAMES.get(language, "English")
        parts = [
            "You are NutriCare's educational health and fitness assistant.",
            "Provide accurate, supportive general wellness information and never diagnose medical conditions.",
            f"Respond naturally in {lang_name}.",
        ]
        if structured:
            parts.append("Populate all required response schema fields clearly and concisely.")
        if caller_instruction:
            parts.append(f"Context guidance: {caller_instruction}")
        return " ".join(parts)

    def _map_sdk_error(self, exc: errors.APIError) -> ExternalServiceError:
        code = getattr(exc, "code", None)
        status_str = str(getattr(exc, "status", "") or "").upper()
        logger.warning("Gemini APIError mapped code=%s status=%s", code, status_str or "-")

        if code in (401, 403) or status_str in ("UNAUTHENTICATED", "PERMISSION_DENIED"):
            return ExternalServiceError(
                status_code=502,
                code="AI_UPSTREAM_AUTH_ERROR",
                message="Upstream AI authentication failed.",
                retryable=False,
            )
        if code == 429 or status_str == "RESOURCE_EXHAUSTED":
            return ExternalServiceError(
                status_code=429,
                code="AI_RATE_LIMITED",
                message="AI service rate limit reached. Please retry shortly.",
                retryable=True,
            )
        if code == 504 or status_str == "DEADLINE_EXCEEDED":
            return ExternalServiceError(
                status_code=504,
                code="AI_TIMEOUT",
                message="Upstream AI request timed out.",
                retryable=True,
            )
        return ExternalServiceError(
            status_code=503,
            code="AI_UNAVAILABLE",
            message="Upstream AI service is currently unavailable.",
            retryable=True,
        )

    async def _call_generate_content(
        self,
        *,
        prompt: str,
        config: types.GenerateContentConfig,
    ) -> Any:
        client = self._require_ready_client()
        try:
            coro = client.aio.models.generate_content(
                model=self._settings.gemini_default_model,
                contents=prompt,
                config=config,
            )
            return await asyncio.wait_for(
                coro,
                timeout=self._settings.gemini_timeout_seconds,
            )
        except errors.APIError as exc:
            raise self._map_sdk_error(exc) from None
        except (asyncio.TimeoutError, TimeoutError, httpx.TimeoutException):
            logger.warning("Gemini request timed out after %.1fs", self._settings.gemini_timeout_seconds)
            raise ExternalServiceError(
                status_code=504,
                code="AI_TIMEOUT",
                message="Upstream AI request timed out.",
                retryable=True,
            ) from None
        except httpx.HTTPError as exc:
            logger.warning("Gemini transport error type=%s", type(exc).__name__)
            raise ExternalServiceError(
                status_code=503,
                code="AI_UNAVAILABLE",
                message="Upstream AI service is currently unavailable.",
                retryable=True,
            ) from None

    async def generate_text(
        self,
        *,
        prompt: str,
        language: str = "en",
        system_instruction: str | None = None,
        max_output_tokens: int = 512,
    ) -> str:
        """Generate sanitized plain text asynchronously via the configured Gemini model."""
        config = types.GenerateContentConfig(
            system_instruction=self._build_system_instruction(
                language=language,
                caller_instruction=system_instruction,
                structured=False,
            ),
            temperature=0.4,
            max_output_tokens=min(max_output_tokens, 1024),
        )
        response = await self._call_generate_content(prompt=prompt, config=config)
        text = getattr(response, "text", None)
        if not isinstance(text, str) or not text.strip():
            logger.warning("Gemini returned empty or non-text payload.")
            raise ExternalServiceError(
                status_code=502,
                code="AI_INVALID_RESPONSE",
                message="Upstream AI returned an invalid or empty response.",
                retryable=True,
            )
        return text.strip()

    async def generate_structured(
        self,
        *,
        prompt: str,
        response_model: type[ModelT],
        language: str = "en",
        system_instruction: str | None = None,
        max_output_tokens: int = 512,
    ) -> ModelT:
        """Generate JSON constrained by `response_model` schema and validate strictly with Pydantic."""
        config = types.GenerateContentConfig(
            system_instruction=self._build_system_instruction(
                language=language,
                caller_instruction=system_instruction,
                structured=True,
            ),
            temperature=0.2,
            max_output_tokens=min(max_output_tokens, 1024),
            response_mime_type="application/json",
            response_json_schema=response_model.model_json_schema(),
        )
        response = await self._call_generate_content(prompt=prompt, config=config)

        raw_text = getattr(response, "text", None)
        if isinstance(raw_text, str) and raw_text.strip():
            try:
                return response_model.model_validate_json(raw_text)
            except (ValidationError, ValueError) as exc:
                logger.warning("Gemini structured output validation failed type=%s", type(exc).__name__)
                raise ExternalServiceError(
                    status_code=502,
                    code="AI_INVALID_RESPONSE",
                    message="Upstream AI returned malformed structured data.",
                    retryable=True,
                ) from None

        parsed = getattr(response, "parsed", None)
        if parsed is not None:
            try:
                return response_model.model_validate(parsed)
            except (ValidationError, ValueError) as exc:
                logger.warning("Gemini parsed object validation failed type=%s", type(exc).__name__)
                raise ExternalServiceError(
                    status_code=502,
                    code="AI_INVALID_RESPONSE",
                    message="Upstream AI returned malformed structured data.",
                    retryable=True,
                ) from None

        logger.warning("Gemini returned empty structured response.")
        raise ExternalServiceError(
            status_code=502,
            code="AI_INVALID_RESPONSE",
            message="Upstream AI returned an empty structured response.",
            retryable=True,
        )
