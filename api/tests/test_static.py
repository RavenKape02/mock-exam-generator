"""Serving the built web app: routing, fallback status codes, caching and gzip.

Every test builds a small fake build in a temp folder; the real web-app/build
is never read.
"""

from __future__ import annotations

import base64
import json
import logging
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from oplan_api.config import DEFAULT_STATIC_DIR, Settings
from oplan_api.main import create_app
from oplan_api.static import (
    CACHE_IMMUTABLE,
    CACHE_REVALIDATE,
    StaticSite,
    clerk_origin,
    is_api_path,
    media_type_for,
)
from tests.conftest import make_settings

INDEX = "<!doctype html><title>home</title>"
ABOUT = "<!doctype html><title>about</title>"
SHELL = "<!doctype html><title>app shell</title>"
SCRIPT = "export const start = 1;"
SECRET = "outside the build"
IMMUTABLE_JS = "_app/immutable/entry/start.a1b2c3.js"


@pytest.fixture
def build(tmp_path: Path) -> Path:
    """A fake adapter-static build, with a file outside it that must never be served."""
    root = tmp_path / "build"
    files = {
        "index.html": INDEX,
        "about.html": ABOUT,
        "200.html": SHELL,
        "favicon.ico": "icon",
        "robots.txt": "User-agent: *",
        IMMUTABLE_JS: SCRIPT,
        "_app/version.json": '{"version":"1"}',
        "figures/sample.svg": "<svg/>",
        "big.html": "<!doctype html>" + "<p>padding</p>" * 200,
    }
    for name, body in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body, encoding="utf-8")
    (tmp_path / "secret.txt").write_text(SECRET, encoding="utf-8")
    return root


@pytest.fixture
def site_client(build: Path) -> TestClient:
    return TestClient(create_app(make_settings(static_dir=build)))


def site(build: Path) -> StaticSite:
    async def unused(scope, receive, send) -> None:  # pragma: no cover - never called
        raise AssertionError

    return StaticSite(build, fallback=unused)


# --- routing -----------------------------------------------------------------


def test_root_serves_index(site_client: TestClient) -> None:
    response = site_client.get("/")

    assert response.status_code == 200
    assert response.text == INDEX
    assert response.headers["content-type"] == "text/html; charset=utf-8"


def test_an_exact_file_is_served_with_its_type(site_client: TestClient) -> None:
    response = site_client.get(f"/{IMMUTABLE_JS}")

    assert response.status_code == 200
    assert response.text == SCRIPT
    assert response.headers["content-type"] == "text/javascript; charset=utf-8"


@pytest.mark.parametrize("path", ["/about", "/about/"])
def test_a_prerendered_page_is_found_without_its_extension(
    site_client: TestClient, path: str
) -> None:
    response = site_client.get(path)

    assert response.status_code == 200
    assert response.text == ABOUT


@pytest.mark.parametrize(
    "path",
    [
        "/app",
        "/app/",
        "/app/exams/0f9c2d1e-5b7a-4c3e-9d8f-1a2b3c4d5e6f",
        "/app/exams/0f9c2d1e-5b7a-4c3e-9d8f-1a2b3c4d5e6f/review",
        "/admin",
        "/admin/questions/q-123/edit",
    ],
)
def test_app_and_admin_deep_links_get_the_shell_with_200(
    site_client: TestClient, path: str
) -> None:
    response = site_client.get(path)

    assert response.status_code == 200
    assert response.text == SHELL
    assert response.headers["content-type"] == "text/html; charset=utf-8"


@pytest.mark.parametrize("path", ["/nope", "/application", "/administrator", "/figures", "/a/b"])
def test_other_unknown_pages_get_the_shell_with_404(site_client: TestClient, path: str) -> None:
    response = site_client.get(path)

    assert response.status_code == 404
    assert response.text == SHELL
    assert response.headers["content-type"] == "text/html; charset=utf-8"


@pytest.mark.parametrize("path", ["/api", "/api/", "/api/nope", "/api/exams/x/nope"])
def test_unknown_api_paths_get_the_json_404(site_client: TestClient, path: str) -> None:
    response = site_client.get(path)

    assert response.status_code == 404
    assert response.headers["content-type"] == "application/json"
    assert response.json()["code"] == "not_found"


def test_api_routes_still_win(site_client: TestClient) -> None:
    response = site_client.get("/api/public-config")

    assert response.status_code == 200
    assert "figuresBaseUrl" in response.json()


def test_other_methods_on_pages_get_the_json_404(site_client: TestClient) -> None:
    response = site_client.post("/about")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_a_wrong_method_on_an_api_route_is_still_405(site_client: TestClient) -> None:
    response = site_client.post("/api/public-config")

    assert response.status_code == 405
    assert response.json()["code"] == "method_not_allowed"


def test_head_sends_headers_without_a_body(site_client: TestClient) -> None:
    response = site_client.head("/app/exams/abc")

    assert response.status_code == 200
    assert response.content == b""
    assert response.headers["content-length"] == str(len(SHELL))


# --- traversal ---------------------------------------------------------------


@pytest.mark.parametrize(
    "path", ["/%2e%2e/secret.txt", "/..%2fsecret.txt", "/figures/%2e%2e/%2e%2e/secret.txt"]
)
def test_paths_cannot_leave_the_build(site_client: TestClient, path: str) -> None:
    response = site_client.get(path)

    assert SECRET not in response.text
    assert response.status_code == 404


def test_find_never_resolves_outside_the_root(build: Path) -> None:
    secret = build.parent / "secret.txt"
    static = site(build)

    for path in ["../secret.txt", "..\\secret.txt", "/../secret.txt", str(secret), "a\x00b"]:
        hit = static.find(path)
        assert hit is not None
        assert hit.path == (build / "200.html").resolve()
        assert hit.status == 404


def test_find_resolves_inside_paths(build: Path) -> None:
    static = site(build)

    hit = static.find("/figures/../about")
    assert hit is not None
    assert hit.path == (build / "about.html").resolve()
    assert hit.status == 200


# --- when there is no build ----------------------------------------------------


def test_nothing_is_served_without_a_static_dir() -> None:
    client = TestClient(create_app(make_settings(static_dir=None)))

    response = client.get("/")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_a_missing_static_dir_is_logged_and_skipped(
    tmp_path: Path, caplog: pytest.LogCaptureFixture
) -> None:
    with caplog.at_level(logging.WARNING, logger="oplan_api.static"):
        client = TestClient(create_app(make_settings(static_dir=tmp_path / "missing")))

    assert "is not a folder" in caplog.text
    assert client.get("/app").json()["code"] == "not_found"


def test_without_the_shell_unknown_pages_get_the_json_404(build: Path) -> None:
    (build / "200.html").unlink()
    client = TestClient(create_app(make_settings(static_dir=build)))

    assert client.get("/about").status_code == 200
    response = client.get("/app/exams/abc")
    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_without_an_index_the_root_gets_the_json_404(build: Path) -> None:
    (build / "index.html").unlink()
    client = TestClient(create_app(make_settings(static_dir=build)))

    response = client.get("/")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


# --- caching -------------------------------------------------------------------


def test_hashed_build_files_are_cached_for_a_year(site_client: TestClient) -> None:
    response = site_client.get(f"/{IMMUTABLE_JS}")

    assert response.headers["cache-control"] == CACHE_IMMUTABLE


@pytest.mark.parametrize(
    "path", ["/", "/about", "/favicon.ico", "/_app/version.json", "/app/exams/abc", "/nope"]
)
def test_everything_else_is_revalidated(site_client: TestClient, path: str) -> None:
    response = site_client.get(path)

    assert response.headers["cache-control"] == CACHE_REVALIDATE


# --- public config in every page ------------------------------------------------

HEADED = "<!doctype html><html><head><title>log in</title></head><body></body></html>"
CONFIG_TAG = '<script type="application/json" id="oplan-public-config">'


@pytest.fixture
def headed_build(build: Path) -> Path:
    """The fake build with real ``<head>`` elements, as SvelteKit writes them."""
    for name in ("login.html", "200.html"):
        (build / name).write_text(HEADED, encoding="utf-8")
    return build


def config_in(page: str) -> dict[str, object]:
    """The JSON of the page's inline config block."""
    start = page.index(CONFIG_TAG) + len(CONFIG_TAG)
    return json.loads(page[start : page.index("</script>", start)])


@pytest.mark.parametrize("path", ["/login", "/app/exams/abc", "/nope"])
def test_pages_carry_the_public_config_inside_their_head(headed_build: Path, path: str) -> None:
    settings = make_settings(
        static_dir=headed_build,
        clerk_publishable_key=CLERK_KEY,
        turnstile_site_key="1x00000000000000000000AA",
        figures_base_url="https://figures.example.test",
    )
    with TestClient(create_app(settings)) as client:
        page = client.get(path).text
        api = client.get("/api/public-config").json()

    assert page.startswith(f"<!doctype html><html><head>{CONFIG_TAG}")
    assert (
        config_in(page)
        == api
        == {
            "clerkPublishableKey": CLERK_KEY,
            "turnstileSiteKey": "1x00000000000000000000AA",
            "figuresBaseUrl": "https://figures.example.test",
        }
    )


def test_unset_keys_are_null_in_the_page(headed_build: Path) -> None:
    client = TestClient(create_app(make_settings(static_dir=headed_build)))

    config = config_in(client.get("/login").text)

    assert config["clerkPublishableKey"] is None
    assert config["turnstileSiteKey"] is None


def test_no_config_value_can_close_the_tag(headed_build: Path) -> None:
    hostile = "</script><script>alert(1)</script><!--&"
    client = TestClient(
        create_app(make_settings(static_dir=headed_build, turnstile_site_key=hostile))
    )

    page = client.get("/login").text

    assert page.count("</script>") == 1
    assert "<!--" not in page
    assert config_in(page)["turnstileSiteKey"] == hostile


def test_the_config_never_carries_secrets(headed_build: Path) -> None:
    settings = make_settings(
        static_dir=headed_build,
        clerk_secret_key="sk_test_made-up",
        turnstile_secret_key="0x-made-up",
    )

    page = TestClient(create_app(settings)).get("/login").text

    assert "sk_test_made-up" not in page
    assert "0x-made-up" not in page


def test_head_of_a_page_counts_the_config(headed_build: Path) -> None:
    client = TestClient(create_app(make_settings(static_dir=headed_build)))

    full = client.get("/login")
    head = client.head("/login")

    assert head.status_code == 200
    assert head.content == b""
    assert head.headers["content-length"] == str(len(full.content))
    assert len(full.content) > len(HEADED)


def test_files_and_pages_without_a_head_are_served_as_built(site_client: TestClient) -> None:
    assert site_client.get("/about").text == ABOUT
    assert site_client.get("/figures/sample.svg").text == "<svg/>"


# --- Clerk preconnect --------------------------------------------------------------

# "clerk.example.test$" in base64, the shape of a real publishable key; not a real key.
CLERK_KEY = "pk_test_" + base64.b64encode(b"clerk.example.test$").decode()


@pytest.fixture
def clerk_client(build: Path) -> TestClient:
    return TestClient(create_app(make_settings(static_dir=build, clerk_publishable_key=CLERK_KEY)))


@pytest.mark.parametrize("path", ["/about", "/app", "/app/exams/abc", "/admin/bank", "/nope"])
def test_pages_preconnect_to_the_clerk_host(clerk_client: TestClient, path: str) -> None:
    response = clerk_client.get(path)

    assert response.headers["link"] == "<https://clerk.example.test>; rel=preconnect; crossorigin"


@pytest.mark.parametrize("path", ["/", f"/{IMMUTABLE_JS}", "/favicon.ico", "/robots.txt"])
def test_the_landing_page_and_files_do_not_preconnect(clerk_client: TestClient, path: str) -> None:
    assert "link" not in clerk_client.get(path).headers


@pytest.mark.parametrize("key", [None, ""])
def test_no_preconnect_without_a_clerk_key(build: Path, key: str | None) -> None:
    client = TestClient(create_app(make_settings(static_dir=build, clerk_publishable_key=key)))

    assert "link" not in client.get("/app").headers


@pytest.mark.parametrize("key", [None, "", "pk_test_!!!not-base64!!!", "sk_test_abc"])
def test_clerk_origin_is_none_without_a_usable_key(key: str | None) -> None:
    assert clerk_origin(make_settings(clerk_publishable_key=key)) is None


def test_clerk_origin_reads_the_host_from_the_key() -> None:
    assert clerk_origin(make_settings(clerk_publishable_key=CLERK_KEY)) == (
        "https://clerk.example.test"
    )


# --- gzip ----------------------------------------------------------------------


def test_large_pages_are_gzipped(site_client: TestClient) -> None:
    response = site_client.get("/big", headers={"Accept-Encoding": "gzip"})

    assert response.status_code == 200
    assert response.headers["content-encoding"] == "gzip"
    assert response.text.startswith("<!doctype html><p>padding</p>")


def test_small_responses_are_not_gzipped(site_client: TestClient) -> None:
    page = site_client.get("/", headers={"Accept-Encoding": "gzip"})
    api = site_client.get("/api/public-config", headers={"Accept-Encoding": "gzip"})

    assert "content-encoding" not in page.headers
    assert "content-encoding" not in api.headers


# --- helpers and settings --------------------------------------------------------


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        ("a.js", "text/javascript"),
        ("a.MJS", "text/javascript"),
        ("a.css", "text/css"),
        ("a.html", "text/html"),
        ("a.svg", "image/svg+xml"),
        ("a.woff2", "font/woff2"),
        ("a.unknownext", "application/octet-stream"),
    ],
)
def test_media_types(name: str, expected: str) -> None:
    assert media_type_for(Path(name)) == expected


@pytest.mark.parametrize(
    ("path", "expected"),
    [("/api", True), ("/api/", True), ("/api/x", True), ("/apix", False), ("/app/api", False)],
)
def test_is_api_path(path: str, expected: bool) -> None:
    assert is_api_path(path) is expected


def test_static_dir_defaults_to_the_web_app_build() -> None:
    assert Settings(_env_file=None).static_dir == DEFAULT_STATIC_DIR
    assert DEFAULT_STATIC_DIR.parts[-2:] == ("web-app", "build")


def test_a_relative_static_dir_is_read_from_the_api_folder(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("STATIC_DIR", "../web-app/build")

    assert Settings(_env_file=None).static_dir == DEFAULT_STATIC_DIR


def test_an_absolute_static_dir_is_kept(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    monkeypatch.setenv("STATIC_DIR", str(tmp_path))

    assert Settings(_env_file=None).static_dir == tmp_path
