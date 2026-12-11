from fastapi import Request

from app.core.config import Settings, get_settings
from app.core.exceptions import ConfigurationError
from app.services.gemini_service import GeminiService


def get_app_settings(request: Request) -> Settings:
    """Resolve active Settings attached to app.state or fallback to cached settings."""
    app_settings = getattr(request.app.state, "settings", None)
    return app_settings if isinstance(app_settings, Settings) else get_settings()


def get_gemini_service(request: Request) -> GeminiService:
    """Resolve the lifespan-managed GeminiService singleton from app.state."""
    service = getattr(request.app.state, "gemini_service", None)
    if not isinstance(service, GeminiService):
        raise ConfigurationError("AI service is not available.")
    return service
