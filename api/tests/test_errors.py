from collections.abc import Iterator

import psycopg
import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from psycopg.errors import NumericValueOutOfRange, UntranslatableCharacter
from pydantic import BaseModel
from sqlalchemy.exc import DataError
from sqlalchemy.exc import TimeoutError as PoolTimeoutError

from oplan_api.errors import AppError, default_message, register_error_handlers


class Body(BaseModel):
    token: str
    count: int


@pytest.fixture
def error_client() -> Iterator[TestClient]:
    app = FastAPI()
    register_error_handlers(app)

    @app.get("/conflict")
    def conflict() -> None:
        raise AppError(409, "in_progress", details={"id": "exam_1"})

    @app.get("/custom")
    def custom() -> None:
        raise AppError(422, "level_closed", "High school exams open soon.")

    @app.get("/teapot")
    def teapot() -> None:
        raise AppError(418, "made_up_code")

    @app.get("/http-detail")
    def http_detail() -> None:
        raise HTTPException(403, "Admins only.")

    @app.get("/http-plain")
    def http_plain() -> None:
        raise HTTPException(401, headers={"WWW-Authenticate": "Bearer"})

    @app.get("/count")
    def count(n: int) -> int:
        return n

    @app.post("/body")
    def body(payload: Body) -> int:
        return payload.count

    @app.get("/boom")
    def boom() -> None:
        raise RuntimeError("secret internals")

    @app.get("/nul-text")
    def nul_text() -> None:
        # What psycopg raises, before sending anything, for a NUL in a text parameter.
        orig = psycopg.DataError("PostgreSQL text fields cannot contain NUL (0x00) bytes")
        raise DataError("SELECT 1", {}, orig)

    @app.get("/nul-json")
    def nul_json() -> None:
        raise DataError("SELECT 1", {}, UntranslatableCharacter("unsupported Unicode escape"))

    @app.get("/pool-timeout")
    def pool_timeout() -> None:
        raise PoolTimeoutError("QueuePool limit of size 3 overflow 2 reached")

    @app.get("/out-of-range")
    def out_of_range() -> None:
        raise DataError("SELECT 1", {}, NumericValueOutOfRange("secret internals"))

    with TestClient(app, raise_server_exceptions=False) as client:
        yield client


def test_app_error_uses_the_envelope(error_client: TestClient) -> None:
    response = error_client.get("/conflict")

    assert response.status_code == 409
    assert response.json() == {
        "code": "in_progress",
        "message": "That clashes with something that already exists.",
        "details": {"id": "exam_1"},
    }


def test_app_error_keeps_a_custom_message(error_client: TestClient) -> None:
    response = error_client.get("/custom")

    assert response.status_code == 422
    assert response.json()["message"] == "High school exams open soon."


def test_unknown_status_falls_back_to_the_internal_message(error_client: TestClient) -> None:
    response = error_client.get("/teapot")

    assert response.status_code == 418
    assert response.json()["code"] == "made_up_code"
    assert response.json()["message"] == default_message("internal", 500)


def test_http_exception_keeps_a_custom_detail(error_client: TestClient) -> None:
    response = error_client.get("/http-detail")

    assert response.status_code == 403
    assert response.json() == {"code": "forbidden", "message": "Admins only.", "details": {}}


def test_http_exception_without_detail_uses_the_default_and_keeps_headers(
    error_client: TestClient,
) -> None:
    response = error_client.get("/http-plain")

    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"
    assert response.json()["message"] == "Please log in to continue."
    assert response.headers["www-authenticate"] == "Bearer"


def test_query_validation_maps_to_validation_code(error_client: TestClient) -> None:
    response = error_client.get("/count", params={"n": "many"})

    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "validation"
    [error] = body["details"]["errors"]
    assert error["loc"] == ["query", "n"]
    assert error["type"] == "int_parsing"


def test_validation_details_never_echo_the_input(error_client: TestClient) -> None:
    response = error_client.post("/body", json={"token": "tok_very_private", "count": "x"})

    assert response.status_code == 422
    assert "tok_very_private" not in response.text
    for error in response.json()["details"]["errors"]:
        assert set(error) == {"loc", "msg", "type"}


def test_unhandled_error_hides_internals(error_client: TestClient) -> None:
    response = error_client.get("/boom")

    assert response.status_code == 500
    assert response.json() == {
        "code": "internal",
        "message": "Something went wrong on our side. Please try again.",
        "details": {},
    }
    assert "secret internals" not in response.text


@pytest.mark.parametrize("path", ["/nul-text", "/nul-json"])
def test_a_nul_character_the_database_refuses_is_a_validation_error(
    error_client: TestClient, path: str
) -> None:
    response = error_client.get(path)

    assert response.status_code == 422
    assert response.json() == {
        "code": "validation",
        "message": "Text cannot contain NUL characters.",
        "details": {},
    }


def test_any_other_data_error_is_still_internal(error_client: TestClient) -> None:
    response = error_client.get("/out-of-range")

    assert response.status_code == 500
    assert response.json()["code"] == "internal"
    assert "secret internals" not in response.text


def test_a_pool_timeout_is_a_503_with_retry_after(error_client: TestClient) -> None:
    response = error_client.get("/pool-timeout")

    assert response.status_code == 503
    assert response.json()["code"] == "unavailable"
    assert "QueuePool" not in response.text
    assert response.headers["retry-after"] == "5"


def test_app_error_str_names_status_and_code() -> None:
    error = AppError(404, "not_found")

    assert str(error) == "404 not_found: We could not find that."
    assert error.details == {}
