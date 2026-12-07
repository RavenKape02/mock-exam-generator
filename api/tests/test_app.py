from fastapi.testclient import TestClient

from oplan_api.main import create_app
from tests.conftest import make_settings


def test_docs_are_served_outside_production() -> None:
    client = TestClient(create_app(make_settings(app_env="development")))

    assert client.get("/api/openapi.json").status_code == 200
    assert client.get("/api/docs").status_code == 200


def test_docs_are_off_in_production() -> None:
    client = TestClient(create_app(make_settings(app_env="production")))

    assert client.get("/api/openapi.json").status_code == 404
    assert client.get("/api/docs").status_code == 404


def test_cors_allows_the_vite_origin_in_development() -> None:
    client = TestClient(create_app(make_settings(app_env="development")))

    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})

    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_cors_is_off_in_production() -> None:
    client = TestClient(create_app(make_settings(app_env="production")))

    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})

    assert "access-control-allow-origin" not in response.headers


def test_cors_rejects_other_origins() -> None:
    client = TestClient(create_app(make_settings(app_env="development")))

    response = client.get("/api/health", headers={"Origin": "https://evil.example"})

    assert "access-control-allow-origin" not in response.headers
