"""Every /api/admin route is admin-only: 401 without a session, 403 for anyone not listed.

The routes are read from the app itself, so a route added later is covered
without touching this file (and the expected list below makes the addition visible).
"""

import re

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from oplan_api.config import Settings
from oplan_api.main import create_app
from tests.admin_factory import ADMIN_ID, STUDENT_ID
from tests.conftest import make_settings
from tests.tokens import TokenFactory

EXPECTED = {
    ("GET", "/api/admin/overview"),
    ("GET", "/api/admin/questions"),
    ("GET", "/api/admin/questions/{question_id}"),
    ("PATCH", "/api/admin/questions/{question_id}"),
    ("DELETE", "/api/admin/questions/{question_id}"),
    ("POST", "/api/admin/questions/{question_id}/restore"),
    ("GET", "/api/admin/runs"),
    ("GET", "/api/admin/runs/{run_id}"),
    ("PATCH", "/api/admin/generation-items/{item_id}"),
    ("GET", "/api/admin/users"),
    ("GET", "/api/admin/users/{clerk_id}"),
    ("GET", "/api/admin/users/{clerk_id}/exams"),
    ("PATCH", "/api/admin/users/{clerk_id}"),
    ("GET", "/api/admin/exams/{exam_id}"),
    ("GET", "/api/admin/reports"),
    ("GET", "/api/admin/questions/{question_id}/reports"),
    ("POST", "/api/admin/reports/{report_id}/resolve"),
    ("POST", "/api/admin/reports/{report_id}/dismiss"),
    ("GET", "/api/admin/study"),
}


def admin_routes(app: FastAPI) -> list[tuple[str, str]]:
    """Every admin (method, path), from the OpenAPI schema (routers are included lazily)."""
    return sorted(
        (method.upper(), path)
        for path, operations in app.openapi()["paths"].items()
        if path.startswith("/api/admin")
        for method in operations
    )


def concrete(path: str) -> str:
    """The route path with every ``{param}`` filled with a made-up value."""
    return re.sub(r"\{[^}]+\}", "1", path)


ROUTES = admin_routes(create_app(make_settings()))


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID)


def test_the_admin_routes_are_the_expected_ones() -> None:
    assert set(ROUTES) == EXPECTED


@pytest.mark.parametrize(("method", "path"), ROUTES)
def test_a_student_is_forbidden(
    auth_client: TestClient, tokens: TokenFactory, method: str, path: str
) -> None:
    response = auth_client.request(
        method, concrete(path), json={}, headers=tokens.headers(STUDENT_ID)
    )

    assert response.status_code == 403
    assert response.json()["code"] == "forbidden"


@pytest.mark.parametrize(("method", "path"), ROUTES)
def test_no_session_is_unauthenticated(auth_client: TestClient, method: str, path: str) -> None:
    response = auth_client.request(method, concrete(path), json={})

    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"


@pytest.mark.parametrize(("method", "path"), ROUTES)
def test_an_expired_session_is_unauthenticated(
    auth_client: TestClient, tokens: TokenFactory, method: str, path: str
) -> None:
    headers = tokens.headers(ADMIN_ID, exp_in=-120)

    response = auth_client.request(method, concrete(path), json={}, headers=headers)

    assert response.status_code == 401


def test_nobody_is_an_admin_when_no_ids_are_listed(db_app: FastAPI, tokens: TokenFactory) -> None:
    db_app.state.settings = make_settings(admin_clerk_ids="")
    db_app.state.clerk_verifier = tokens.verifier()
    with TestClient(db_app) as client:
        response = client.get("/api/admin/overview", headers=tokens.headers(ADMIN_ID))

    assert response.status_code == 403
