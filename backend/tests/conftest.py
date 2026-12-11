from collections.abc import Generator

from fastapi.testclient import TestClient
from pydantic import SecretStr
import pytest

from app.core.config import Settings, get_settings
from app.main import create_app


@pytest.fixture
def test_settings() -> Settings:
    """Isolated Settings object with fake non-real key to prove zero leakage and offline safety."""
    return Settings(
        APP_ENV="development",
        LOG_LEVEL="INFO",
        GEMINI_API_KEY=SecretStr("AIzaFakeSecretShouldNeverLeakInResponsesOrLogs12345"),
        GEMINI_DEFAULT_MODEL="",
        GEMINI_TIMEOUT_SECONDS=30.0,
        CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:4173",
    )


@pytest.fixture
def client(test_settings: Settings) -> Generator[TestClient, None, None]:
    get_settings.cache_clear()
    app = create_app(test_settings)
    with TestClient(app) as test_client:
        yield test_client
    get_settings.cache_clear()
