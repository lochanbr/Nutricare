from contextlib import asynccontextmanager
import logging
import re
import time
from uuid import uuid4

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.ai import router as ai_router
from app.api.routes.health import router as health_router
from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging, request_id_ctx
from app.services.gemini_service import GeminiService

logger = logging.getLogger("nutricare.http")

_SAFE_REQUEST_ID_RE = re.compile(r"^[A-Za-z0-9\-_.]{1,64}$")


def _resolve_incoming_request_id(raw_value: str | None) -> str:
    if raw_value:
        candidate = raw_value.strip()
        if _SAFE_REQUEST_ID_RE.fullmatch(candidate):
            return candidate
    return uuid4().hex


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage FastAPI startup and shutdown lifecycle cleanly, including the Gemini client."""
    settings: Settings = getattr(app.state, "settings", None) or get_settings()
    app.state.settings = settings
    configure_logging(settings.log_level)

    client_factory = getattr(app.state, "gemini_client_factory", None)
    gemini_service = GeminiService(settings=settings, client_factory=client_factory)
    gemini_service.initialize()
    app.state.gemini_service = gemini_service

    logger.info(
        "NutriCare API starting env=%s version=%s cors_origins=%d gemini_ready=%s",
        settings.app_env,
        settings.app_version,
        len(settings.cors_origins),
        gemini_service.is_initialized,
    )
    try:
        yield
    finally:
        await gemini_service.aclose()
        logger.info("NutriCare API shutting down")


def create_app(
    settings: Settings | None = None,
    gemini_client_factory=None,
) -> FastAPI:
    """Create and configure a FastAPI application instance cleanly for runtime or tests."""
    active_settings = settings or get_settings()
    configure_logging(active_settings.log_level)

    app = FastAPI(
        title=active_settings.app_name,
        version=active_settings.app_version,
        docs_url="/docs" if active_settings.app_env != "production" else None,
        redoc_url="/redoc" if active_settings.app_env != "production" else None,
        lifespan=lifespan,
    )
    app.state.settings = active_settings
    if gemini_client_factory is not None:
        app.state.gemini_client_factory = gemini_client_factory

    register_exception_handlers(app)

    @app.middleware("http")
    async def request_context_middleware(request: Request, call_next) -> Response:
        req_id = _resolve_incoming_request_id(request.headers.get("X-Request-ID"))
        request.state.request_id = req_id
        token = request_id_ctx.set(req_id)
        started = time.perf_counter()

        try:
            response = await call_next(request)
        except Exception:
            duration_ms = (time.perf_counter() - started) * 1000.0
            logger.error(
                "method=%s path=%s status=500 duration_ms=%.2f",
                request.method,
                request.url.path,
                duration_ms,
            )
            request_id_ctx.reset(token)
            raise

        duration_ms = (time.perf_counter() - started) * 1000.0
        response.headers["X-Request-ID"] = req_id
        logger.info(
            "method=%s path=%s status=%d duration_ms=%.2f",
            request.method,
            request.url.path,
            response.status_code,
            duration_ms,
        )
        request_id_ctx.reset(token)
        return response

    # Registered after http middleware so CORSMiddleware runs outermost on every response.
    app.add_middleware(
        CORSMiddleware,
        allow_origins=active_settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-Request-ID"],
        expose_headers=["X-Request-ID"],
    )

    app.include_router(health_router)
    app.include_router(ai_router)
    return app


app = create_app()
