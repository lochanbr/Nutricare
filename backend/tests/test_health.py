import json

from fastapi.testclient import TestClient

from app.core.config import Settings


def test_health_endpoint_returns_200_and_public_fields(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert set(data.keys()) == {"status", "name", "version", "environment"}
    assert data == {
        "status": "ok",
        "name": "NutriCare API",
        "version": "0.1.0",
        "environment": "development",
    }


def test_health_response_never_exposes_secrets_or_paths(
    client: TestClient,
    test_settings: Settings,
) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    body_text = json.dumps(response.json())
    secret_val = test_settings.gemini_api_key.get_secret_value()
    assert secret_val not in body_text
    assert "GEMINI_API_KEY" not in body_text
    assert "gemini_api_key" not in body_text
    assert "cors_origins" not in body_text
    assert "\\" not in body_text
