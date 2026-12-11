import pytest
from pydantic import SecretStr, ValidationError

from app.core.config import Settings
from app.core.logging import redact_sensitive_text


def test_settings_can_boot_without_gemini_api_key() -> None:
    settings = Settings(GEMINI_API_KEY=SecretStr(""))
    assert settings.has_gemini_api_key is False
    assert settings.gemini_api_key.get_secret_value() == ""
    assert settings.gemini_timeout_seconds == 30.0
    assert settings.app_env == "development"


def test_settings_parses_comma_separated_cors_origins() -> None:
    settings = Settings(CORS_ORIGINS="http://localhost:5173, https://app.example.com/")
    assert settings.cors_origins == ["http://localhost:5173", "https://app.example.com"]


def test_settings_rejects_wildcard_cors_origin() -> None:
    with pytest.raises(ValidationError, match="Wildcard '\\*' is not allowed"):
        Settings(CORS_ORIGINS="http://localhost:5173,*")


def test_settings_rejects_invalid_timeout() -> None:
    with pytest.raises(ValidationError):
        Settings(GEMINI_TIMEOUT_SECONDS=0)


def test_logging_redactor_masks_api_keys_and_bearer_tokens() -> None:
    raw = "Auth Bearer secret-jwt-token failed for AIzaSyDummySecretValue987654321 and api_key=topsecret"
    masked = redact_sensitive_text(raw)
    assert "secret-jwt-token" not in masked
    assert "AIzaSyDummySecretValue987654321" not in masked
    assert "topsecret" not in masked
    assert "[REDACTED_API_KEY]" in masked
