from typing import Self

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Engine
from sqlalchemy.engine import URL
from sqlalchemy.exc import OperationalError

from oplan_api.main import create_app
from tests.conftest import make_settings


def test_health_is_503_when_no_database_is_set_up(client: TestClient) -> None:
    response = client.get("/api/health")

    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "ok"
    assert body["db"] == "down"
    assert isinstance(body["version"], str)
    assert body["version"]


class DeadSession:
    """Stands in for a session whose database has gone away."""

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *exc_info: object) -> None:
        return None

    def execute(self, *args: object) -> None:
        raise OperationalError("SELECT 1", {}, ConnectionRefusedError("made up"))


def test_health_is_503_when_the_database_does_not_answer(app: FastAPI) -> None:
    # A real dead host can take the full connect timeout on Windows; fake it instead.
    app.state.session_factory = DeadSession

    with TestClient(app) as client:
        response = client.get("/api/health")

    assert response.status_code == 503
    assert response.json()["db"] == "down"


def test_health_reports_ok_with_the_database_up(db_url: URL, db_engine: Engine) -> None:
    app = create_app(make_settings(database_url=db_url.render_as_string(hide_password=False)))

    with TestClient(app) as client:
        response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["db"] == "ok"


def test_unknown_api_path_is_a_json_404(client: TestClient) -> None:
    response = client.get("/api/nope")

    assert response.status_code == 404
    assert response.json() == {
        "code": "not_found",
        "message": "We could not find that.",
        "details": {},
    }


def test_wrong_method_is_a_json_405(client: TestClient) -> None:
    response = client.post("/api/health")

    assert response.status_code == 405
    assert response.json()["code"] == "method_not_allowed"
    assert "GET" in response.headers["allow"]
