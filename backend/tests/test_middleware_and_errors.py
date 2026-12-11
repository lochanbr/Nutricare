import logging

from fastapi import Body
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.config import Settings
from app.core.exceptions import ExternalServiceError
from app.main import create_app


class _SampleBody(BaseModel):
    count: int


def test_cors_uses_configured_allowlist_only(client: TestClient) -> None:
    allowed = client.options(
        "/api/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert allowed.status_code == 200
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert allowed.headers.get("access-control-allow-origin") != "*"

    disallowed = client.get(
        "/api/health",
        headers={"Origin": "https://untrusted.example.com"},
    )
    assert disallowed.status_code == 200
    assert "access-control-allow-origin" not in disallowed.headers


def test_request_id_is_generated_when_missing_and_preserved_when_valid(
    client: TestClient,
) -> None:
    generated = client.get("/api/health")
    gen_id = generated.headers.get("X-Request-ID")
    assert gen_id is not None
    assert len(gen_id) >= 16

    echoed = client.get("/api/health", headers={"X-Request-ID": "nutricare-req-01"})
    assert echoed.headers.get("X-Request-ID") == "nutricare-req-01"


def test_request_logging_omits_secrets(
    test_settings: Settings,
    caplog,
) -> None:
    app = create_app(test_settings)
    with caplog.at_level(logging.INFO, logger="nutricare"):
        with TestClient(app) as tc:
            res = tc.get(
                "/api/health",
                headers={"Authorization": "Bearer super-secret-header-token"},
            )
            assert res.status_code == 200

    joined_logs = "\n".join(rec.getMessage() for rec in caplog.records)
    assert "GET" in joined_logs
    assert "/api/health" in joined_logs
    assert "200" in joined_logs
    assert "super-secret-header-token" not in joined_logs
    assert test_settings.gemini_api_key.get_secret_value() not in joined_logs


def test_standardized_errors_never_leak_stack_traces(test_settings: Settings) -> None:
    app = create_app(test_settings)

    @app.get("/_test/app-error")
    async def trigger_app_error() -> dict[str, str]:
        raise ExternalServiceError(message="AI gateway paused.")

    @app.post("/_test/validation")
    async def trigger_validation(payload: _SampleBody = Body(...)) -> dict[str, int]:
        return {"count": payload.count}

    @app.get("/_test/crash")
    async def trigger_unhandled() -> dict[str, str]:
        raise RuntimeError(
            f"Internal boom at C:\\secret\\path with key={test_settings.gemini_api_key.get_secret_value()}"
        )

    with TestClient(app, raise_server_exceptions=False) as tc:
        r_app = tc.get("/_test/app-error", headers={"X-Request-ID": "err-app-1"})
        assert r_app.status_code == 503
        assert r_app.headers.get("X-Request-ID") == "err-app-1"
        assert r_app.json() == {
            "code": "UPSTREAM_UNAVAILABLE",
            "message": "AI gateway paused.",
            "retryable": True,
            "request_id": "err-app-1",
        }

        r_val = tc.post("/_test/validation", json={"count": "not-an-int"})
        assert r_val.status_code == 422
        val_json = r_val.json()
        assert val_json["code"] == "VALIDATION_ERROR"
        assert r_val.headers.get("X-Request-ID") == val_json["request_id"]

        r_crash = tc.get("/_test/crash")
        assert r_crash.status_code == 500
        crash_json = r_crash.json()
        assert crash_json["code"] == "INTERNAL_SERVER_ERROR"
        assert r_crash.headers.get("X-Request-ID") == crash_json["request_id"]
        assert "Traceback" not in r_crash.text
        assert "RuntimeError" not in r_crash.text
        assert "Internal boom" not in r_crash.text
        assert test_settings.gemini_api_key.get_secret_value() not in r_crash.text
