import base64

from fastapi.testclient import TestClient

from oplan_api.main import create_app
from tests.conftest import make_settings

# A made-up key in Clerk's shape (pk_test_ + base64 of "<host>$"); the app derives the issuer.
MADE_UP_PUBLISHABLE_KEY = "pk_test_" + base64.b64encode(b"made-up.clerk.example$").decode()


def test_public_config_returns_public_keys_and_figures_url() -> None:
    settings = make_settings(
        clerk_publishable_key=MADE_UP_PUBLISHABLE_KEY,
        turnstile_site_key="1x00000000000000000000AA",
        figures_base_url="https://figures.example.test/",
    )
    with TestClient(create_app(settings)) as client:
        response = client.get("/api/public-config")

    assert response.status_code == 200
    assert response.json() == {
        "clerkPublishableKey": MADE_UP_PUBLISHABLE_KEY,
        "turnstileSiteKey": "1x00000000000000000000AA",
        "figuresBaseUrl": "https://figures.example.test",
    }
    assert response.headers["cache-control"] == "public, max-age=300"


def test_public_config_sends_null_for_unset_keys(client: TestClient) -> None:
    body = client.get("/api/public-config").json()

    assert body["clerkPublishableKey"] is None
    assert body["turnstileSiteKey"] is None


def test_public_config_never_sends_secrets() -> None:
    settings = make_settings(clerk_secret_key="sk_test_made-up", turnstile_secret_key="0x-made-up")
    with TestClient(create_app(settings)) as client:
        text = client.get("/api/public-config").text

    assert "sk_test_made-up" not in text
    assert "0x-made-up" not in text
