"""Cloudflare Turnstile: confirming a start-exam token with ``siteverify``.

Only ``success: true`` with an allowed hostname and the ``start-exam`` action
passes. Anything else, including a network error or a 5 second timeout, is a
failure, and the web app resets the widget for a fresh token. Tokens are
single-use and never logged.
"""

from __future__ import annotations

import logging
import uuid
from collections.abc import Collection, Mapping

import httpx

logger = logging.getLogger(__name__)

SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
START_EXAM_ACTION = "start-exam"
TIMEOUT_SECONDS = 5.0

# Cloudflare's documented test keys
# (https://developers.cloudflare.com/turnstile/troubleshooting/testing/). A widget
# with a test site key hands out this dummy token, and only the test secret
# accepts it. The web app uses the always-pass site key on the dev server, where
# the real site key may not allow localhost.
TEST_TOKEN = "XXXX.DUMMY.TOKEN.XXXX"
TEST_SECRET_ALWAYS_PASSES = "1x0000000000000000000000000000000AA"


class TurnstileError(Exception):
    """The token was not confirmed. The message is a short reason, never the token."""


def client_ip(headers: Mapping[str, str]) -> str | None:
    """The visitor's IP: the last ``X-Forwarded-For`` hop, the one Heroku's router appended.

    Earlier hops, and ``CF-Connecting-IP``, are whatever the client sent: the
    domain's records are DNS-only and the ``herokuapp.com`` host is reachable
    directly, so Cloudflare never sets or strips them.
    """
    last_hop = headers.get("x-forwarded-for", "").split(",")[-1].strip()
    return last_hop or None


def verify_turnstile(
    client: httpx.Client,
    *,
    secret: str | None,
    token: str,
    remote_ip: str | None,
    allowed_hostnames: Collection[str],
    action: str = START_EXAM_ACTION,
    allow_test_keys: bool = False,
) -> None:
    """Confirm ``token`` with Cloudflare; raise ``TurnstileError`` unless it passes.

    With ``allow_test_keys`` (never in production), Cloudflare's dummy test token
    is confirmed with the always-pass test secret instead. Test answers carry no
    real hostname or action, so those two checks are skipped for it.
    """
    testing = allow_test_keys and token == TEST_TOKEN
    if testing:
        secret = TEST_SECRET_ALWAYS_PASSES
    if not secret:
        raise TurnstileError("TURNSTILE_SECRET_KEY is not set")
    form = {"secret": secret, "response": token, "idempotency_key": str(uuid.uuid4())}
    if remote_ip:
        form["remoteip"] = remote_ip
    try:
        response = client.post(SITEVERIFY_URL, data=form, timeout=TIMEOUT_SECONDS)
    except httpx.HTTPError as exc:
        raise TurnstileError(f"siteverify did not answer ({type(exc).__name__})") from None
    if not response.is_success:
        raise TurnstileError(f"siteverify answered {response.status_code}")
    try:
        result = response.json()
    except ValueError:
        raise TurnstileError("siteverify answered with something other than JSON") from None
    if not isinstance(result, dict) or result.get("success") is not True:
        codes = result.get("error-codes", []) if isinstance(result, dict) else []
        raise TurnstileError(f"token rejected ({', '.join(map(str, codes)) or 'no reason'})")
    if testing:
        return
    hostname = str(result.get("hostname", "")).lower()
    if hostname not in {h.lower() for h in allowed_hostnames}:
        raise TurnstileError(f"token was made on an unlisted hostname ({hostname or 'none'})")
    if result.get("action") != action:
        raise TurnstileError("token was made for another action")
