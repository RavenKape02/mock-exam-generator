"""Production sends plain HTTP to HTTPS and www to the canonical host, and sets HSTS."""

from __future__ import annotations

from fastapi.testclient import TestClient

from oplan_api.main import create_app
from tests.conftest import make_settings

HSTS = "max-age=31536000"


def prod_client(**overrides: object) -> TestClient:
    settings = make_settings(app_env="production", **overrides)
    return TestClient(create_app(settings), follow_redirects=False)


def test_http_through_the_router_is_redirected_to_https() -> None:
    client = prod_client()

    response = client.get(
        "/api/public-config?x=1",
        headers={"Host": "oplanaral.tech", "X-Forwarded-Proto": "http"},
    )

    assert response.status_code == 308
    assert response.headers["location"] == "https://oplanaral.tech/api/public-config?x=1"
    assert response.headers["strict-transport-security"] == HSTS


def test_a_post_keeps_its_method_with_308() -> None:
    client = prod_client()

    response = client.post(
        "/api/exams", headers={"Host": "oplanaral.tech", "X-Forwarded-Proto": "http"}
    )

    assert response.status_code == 308


def test_https_through_the_router_is_served_with_hsts() -> None:
    client = prod_client()

    response = client.get(
        "/api/public-config",
        headers={"Host": "oplanaral.tech", "X-Forwarded-Proto": "https"},
    )

    assert response.status_code == 200
    assert response.headers["strict-transport-security"] == HSTS


def test_a_direct_request_without_the_router_header_is_served() -> None:
    """A local curl at the container (the DEPLOY.md image check) is not redirected."""
    client = prod_client()

    assert client.get("/api/public-config").status_code == 200


def test_www_goes_to_the_canonical_host() -> None:
    client = prod_client(canonical_host="oplanaral.tech")

    response = client.get(
        "/app/exams/new",
        headers={"Host": "www.oplanaral.tech", "X-Forwarded-Proto": "https"},
    )

    assert response.status_code == 308
    assert response.headers["location"] == "https://oplanaral.tech/app/exams/new"


def test_other_hosts_are_left_alone_with_a_canonical_host() -> None:
    client = prod_client(canonical_host="oplanaral.tech")

    response = client.get(
        "/api/public-config",
        headers={"Host": "oplanaral-abc123.herokuapp.com", "X-Forwarded-Proto": "https"},
    )

    assert response.status_code == 200


def test_development_neither_redirects_nor_sets_hsts() -> None:
    client = TestClient(create_app(make_settings()), follow_redirects=False)

    response = client.get(
        "/api/public-config",
        headers={"Host": "localhost", "X-Forwarded-Proto": "http"},
    )

    assert response.status_code == 200
    assert "strict-transport-security" not in response.headers
