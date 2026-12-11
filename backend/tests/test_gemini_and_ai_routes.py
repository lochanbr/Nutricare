import asyncio
import json
import logging
from types import SimpleNamespace

from fastapi.testclient import TestClient
from google.genai import errors
from pydantic import SecretStr
import pytest

from app.core.config import Settings
from app.core.exceptions import ConfigurationError
from app.main import create_app
from app.schemas.ai import StructuredWellnessOutput
from app.services.gemini_service import GeminiService


class FakeAsyncModels:
    def __init__(self, handler) -> None:
        self._handler = handler
        self.calls: list[dict] = []

    async def generate_content(self, *, model: str, contents: str, config=None):
        self.calls.append({"model": model, "contents": contents, "config": config})
        result = self._handler(model=model, contents=contents, config=config)
        if asyncio.iscoroutine(result):
            return await result
        return result


class FakeAsyncClient:
    def __init__(self, handler) -> None:
        self.models = FakeAsyncModels(handler)
        self.closed = False

    async def aclose(self) -> None:
        self.closed = True


class FakeGenaiClient:
    def __init__(self, *, handler, api_key: str, http_options=None) -> None:
        self.api_key = api_key
        self.http_options = http_options
        self.aio = FakeAsyncClient(handler)
        self.sync_closed = False

    def close(self) -> None:
        self.sync_closed = True


def _ai_settings(**overrides) -> Settings:
    defaults = {
        "APP_ENV": "development",
        "LOG_LEVEL": "INFO",
        "GEMINI_API_KEY": SecretStr("AIzaFakeSecretTestKey999999999"),
        "GEMINI_DEFAULT_MODEL": "gemini-test-flash",
        "GEMINI_TIMEOUT_SECONDS": 2.0,
        "CORS_ORIGINS": "http://localhost:5173",
    }
    defaults.update(overrides)
    return Settings(**defaults)


def test_gemini_service_initializes_reuses_and_closes_single_client() -> None:
    created_clients: list[FakeGenaiClient] = []

    def factory(**kwargs):
        client = FakeGenaiClient(
            handler=lambda **_: SimpleNamespace(text="Balanced meals support steady energy."),
            **kwargs,
        )
        created_clients.append(client)
        return client

    settings = _ai_settings()
    app = create_app(settings=settings, gemini_client_factory=factory)

    with TestClient(app) as client:
        assert len(created_clients) == 1
        assert app.state.gemini_service.is_initialized is True
        assert created_clients[0].http_options.timeout == 2000

        res1 = client.post("/api/ai/generate", json={"prompt": "Tips for hydration"})
        res2 = client.post("/api/ai/generate", json={"prompt": "Tips for sleep", "language": "kn"})
        assert res1.status_code == 200
        assert res2.status_code == 200
        # Same single client reused across multiple requests
        assert len(created_clients) == 1
        assert len(created_clients[0].aio.models.calls) == 2

    # Lifespan shutdown closes both async & sync client handles
    assert created_clients[0].aio.closed is True
    assert created_clients[0].sync_closed is True


def test_missing_api_key_allows_health_and_returns_safe_503_on_ai_routes() -> None:
    settings = _ai_settings(GEMINI_API_KEY=SecretStr(""), GEMINI_DEFAULT_MODEL="")
    app = create_app(settings=settings)

    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        gen = client.post("/api/ai/generate", json={"prompt": "Hello"})
        assert gen.status_code == 503
        assert gen.json()["code"] == "CONFIGURATION_ERROR"
        assert gen.json()["retryable"] is False

        struct = client.post("/api/ai/structured", json={"prompt": "Hello"})
        assert struct.status_code == 503
        assert struct.json()["code"] == "CONFIGURATION_ERROR"


@pytest.mark.asyncio
async def test_gemini_service_raises_configuration_error_when_key_missing() -> None:
    service = GeminiService(_ai_settings(GEMINI_API_KEY=SecretStr("")))
    service.initialize()
    assert service.is_initialized is False
    with pytest.raises(ConfigurationError):
        await service.generate_text(prompt="Test prompt")


@pytest.mark.parametrize("lang", ["en", "kn", "hi", "ta", "te", "ml"])
def test_successful_text_generation_supports_all_six_languages(lang: str) -> None:
    def factory(**kwargs):
        return FakeGenaiClient(
            handler=lambda **call: SimpleNamespace(text=f"Response in {lang}."),
            **kwargs,
        )

    app = create_app(settings=_ai_settings(), gemini_client_factory=factory)
    with TestClient(app) as client:
        res = client.post(
            "/api/ai/generate",
            json={
                "prompt": "Explain whole grains",
                "language": lang,
                "system_instruction": "Keep it beginner friendly.",
            },
            headers={"X-Request-ID": f"req-{lang}-1"},
        )
        assert res.status_code == 200
        assert res.json() == {
            "text": f"Response in {lang}.",
            "language": lang,
            "request_id": f"req-{lang}-1",
        }


def test_successful_structured_generation_enforces_schema() -> None:
    valid_json = json.dumps(
        {
            "title": "Steady Daily Energy",
            "summary": "Pair whole grains, legumes, and leafy greens across meals.",
            "key_points": [
                "Include a protein source at each meal.",
                "Stay hydrated steadily through the day.",
            ],
            "disclaimer": "Educational wellness guidance only; consult a clinician for medical care.",
        }
    )
    captured_configs = []

    def factory(**kwargs):
        def handle(*, config=None, **_):
            captured_configs.append(config)
            return SimpleNamespace(text=valid_json)

        return FakeGenaiClient(handler=handle, **kwargs)

    app = create_app(settings=_ai_settings(), gemini_client_factory=factory)
    with TestClient(app) as client:
        res = client.post(
            "/api/ai/structured",
            json={"prompt": "Summarize everyday energy habits", "language": "hi"},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["schema_type"] == "wellness_summary"
        assert body["language"] == "hi"
        assert body["data"]["title"] == "Steady Daily Energy"
        assert len(body["data"]["key_points"]) == 2
        assert captured_configs[0].response_mime_type == "application/json"
        assert captured_configs[0].response_json_schema == StructuredWellnessOutput.model_json_schema()


@pytest.mark.parametrize(
    "bad_payload",
    [
        SimpleNamespace(text="not json at all"),
        SimpleNamespace(text=json.dumps({"title": "Missing required fields"})),
        SimpleNamespace(text="   "),
    ],
)
def test_invalid_structured_output_is_rejected_with_502(bad_payload) -> None:
    def factory(**kwargs):
        return FakeGenaiClient(handler=lambda **_: bad_payload, **kwargs)

    app = create_app(settings=_ai_settings(), gemini_client_factory=factory)
    with TestClient(app) as client:
        res = client.post("/api/ai/structured", json={"prompt": "Summarize sleep hygiene"})
        assert res.status_code == 502
        body = res.json()
        assert body["code"] == "AI_INVALID_RESPONSE"
        assert "not json at all" not in res.text


def test_rate_limit_maps_to_429_and_never_exposes_secret() -> None:
    secret = "AIzaLeakyUpstreamKeyShouldNeverReachClient888"

    def raise_rate_limit(**_):
        raise errors.APIError(
            429,
            {"error": {"message": f"Quota exceeded for key {secret}", "status": "RESOURCE_EXHAUSTED"}},
        )

    app = create_app(
        settings=_ai_settings(GEMINI_API_KEY=SecretStr(secret)),
        gemini_client_factory=lambda **kw: FakeGenaiClient(handler=raise_rate_limit, **kw),
    )
    with TestClient(app) as client:
        res = client.post("/api/ai/generate", json={"prompt": "Hello"})
        assert res.status_code == 429
        assert res.json()["code"] == "AI_RATE_LIMITED"
        assert res.json()["retryable"] is True
        assert secret not in res.text
        assert "Quota exceeded" not in res.text


def test_upstream_auth_failure_maps_to_502_without_exposing_secret() -> None:
    secret = "AIzaInvalidSecretKeyNeverReveal777"

    def raise_auth_err(**_):
        raise errors.APIError(
            403,
            {"error": {"message": f"API key {secret} invalid at path /v1beta", "status": "PERMISSION_DENIED"}},
        )

    app = create_app(
        settings=_ai_settings(GEMINI_API_KEY=SecretStr(secret)),
        gemini_client_factory=lambda **kw: FakeGenaiClient(handler=raise_auth_err, **kw),
    )
    with TestClient(app) as client:
        res = client.post("/api/ai/generate", json={"prompt": "Hello"})
        assert res.status_code == 502
        assert res.json()["code"] == "AI_UPSTREAM_AUTH_ERROR"
        assert res.json()["retryable"] is False
        assert secret not in res.text
        assert "/v1beta" not in res.text


def test_timeout_maps_to_504() -> None:
    async def slow_response(**_):
        await asyncio.sleep(0.35)
        return SimpleNamespace(text="Too late")

    app = create_app(
        settings=_ai_settings(GEMINI_TIMEOUT_SECONDS=0.05),
        gemini_client_factory=lambda **kw: FakeGenaiClient(handler=slow_response, **kw),
    )
    with TestClient(app) as client:
        res = client.post("/api/ai/generate", json={"prompt": "Slow prompt"})
        assert res.status_code == 504
        assert res.json()["code"] == "AI_TIMEOUT"
        assert res.json()["retryable"] is True


def test_unexpected_sdk_exception_maps_to_500_without_trace() -> None:
    def boom(**_):
        raise RuntimeError("Internal SDK crash C:\\Users\\private\\file.py")

    app = create_app(
        settings=_ai_settings(),
        gemini_client_factory=lambda **kw: FakeGenaiClient(handler=boom, **kw),
    )
    with TestClient(app, raise_server_exceptions=False) as client:
        res = client.post("/api/ai/generate", json={"prompt": "Hello"})
        assert res.status_code == 500
        assert res.json()["code"] == "INTERNAL_SERVER_ERROR"
        assert "Traceback" not in res.text
        assert "Internal SDK crash" not in res.text


def test_invalid_inputs_and_client_control_fields_rejected_422() -> None:
    app = create_app(
        settings=_ai_settings(),
        gemini_client_factory=lambda **kw: FakeGenaiClient(
            handler=lambda **_: SimpleNamespace(text="ok"),
            **kw,
        ),
    )
    with TestClient(app) as client:
        assert client.post("/api/ai/generate", json={"prompt": "   "}).status_code == 422
        assert client.post("/api/ai/generate", json={"prompt": "x" * 2001}).status_code == 422
        assert client.post("/api/ai/generate", json={"prompt": "hi", "language": "fr"}).status_code == 422
        # Client cannot override model or pass api_key
        assert client.post(
            "/api/ai/generate",
            json={"prompt": "hi", "model": "gemini-custom"},
        ).status_code == 422
        assert client.post(
            "/api/ai/structured",
            json={"prompt": "hi", "api_key": "override"},
        ).status_code == 422
        assert client.post(
            "/api/ai/structured",
            json={"prompt": "hi", "system_instruction": "y" * 501},
        ).status_code == 422


def test_prompts_are_not_written_to_logs(caplog) -> None:
    sensitive_prompt = "PRIVATE_PROMPT_PATIENT_NOTE_DO_NOT_LOG"
    app = create_app(
        settings=_ai_settings(),
        gemini_client_factory=lambda **kw: FakeGenaiClient(
            handler=lambda **_: SimpleNamespace(text="General hydration advice."),
            **kw,
        ),
    )
    with caplog.at_level(logging.DEBUG, logger="nutricare"):
        with TestClient(app) as client:
            res = client.post("/api/ai/generate", json={"prompt": sensitive_prompt})
            assert res.status_code == 200

    joined = "\n".join(rec.getMessage() for rec in caplog.records)
    assert sensitive_prompt not in joined
