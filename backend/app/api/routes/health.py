from fastapi import APIRouter, Depends, Request

from app.core.config import Settings, get_settings
from app.schemas.health import HealthResponse

router = APIRouter(prefix="/api", tags=["health"])


def _resolve_settings(request: Request) -> Settings:
    """Resolve app-scoped settings if attached to app.state, otherwise cached env settings."""
    app_settings = getattr(request.app.state, "settings", None)
    return app_settings if isinstance(app_settings, Settings) else get_settings()


@router.get("/health", response_model=HealthResponse, summary="Backend liveness check")
async def get_health(settings: Settings = Depends(_resolve_settings)) -> HealthResponse:
    """Confirm FastAPI backend availability without exposing keys, env values, or paths."""
    return HealthResponse(
        status="ok",
        name=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
    )
