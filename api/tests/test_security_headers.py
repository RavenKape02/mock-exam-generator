"""Every response, page or API, carries the noindex and basic security headers."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.responses import PlainTextResponse
from fastapi.testclient import TestClient

from oplan_api.main import create_app
from oplan_api.security_headers import SECURITY_HEADERS, SecurityHeadersMiddleware
from tests.conftest import make_settings


def assert_security_headers(headers) -> None:
    assert headers["x-robots-tag"] == "noindex, nofollow"
    assert headers["x-content-type-options"] == "nosniff"
    assert headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert headers["content-security-policy"] == "frame-ancestors 'none'"
    assert headers["x-frame-options"] == "DENY"


@pytest.fixture
def build(tmp_path: Path) -> Path:
    root = tmp_path / "build"
    root.mkdir()
    (root / "index.html").write_text("<!doctype html>", encoding="utf-8")
    (root / "200.html").write_text("<!doctype html>", encoding="utf-8")
    return root


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/"),
        ("GET", "/app/exams/abc"),
        ("GET", "/nope"),
        ("GET", "/api/public-config"),
        ("GET", "/api/nope"),
        ("POST", "/api/public-config"),
        ("GET", "/api/me"),
    ],
)
def test_pages_and_api_responses_carry_the_headers(build: Path, method: str, path: str) -> None:
    client = TestClient(create_app(make_settings(static_dir=build)))

    response = client.request(method, path)

    assert_security_headers(response.headers)


def test_the_headers_are_there_without_a_web_build(client: TestClient) -> None:
    assert_security_headers(client.get("/api/public-config").headers)


def test_a_response_keeps_its_own_value() -> None:
    inner = FastAPI()

    @inner.get("/")
    def page() -> PlainTextResponse:
        return PlainTextResponse("ok", headers={"Referrer-Policy": "no-referrer"})

    client = TestClient(SecurityHeadersMiddleware(inner))
    response = client.get("/")

    assert response.headers["referrer-policy"] == "no-referrer"
    assert response.headers["x-robots-tag"] == SECURITY_HEADERS["X-Robots-Tag"]
    assert response.headers.get_list("referrer-policy") == ["no-referrer"]
