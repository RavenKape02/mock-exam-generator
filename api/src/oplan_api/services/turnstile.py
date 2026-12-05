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


class TurnstileError(Exception):
    """The token was not confirmed. The message is a short reason, never the token."""


def client_ip(headers: Mapping[str, str]) -> str | None:
    """The visitor's IP: ``CF-Connecting-IP`` if present, else the first ``X-Forwarded-For`` hop."""
    connecting = headers.get("cf-connecting-ip", "").strip()
    if connecting:
        return connecting
    first_hop = headers.get("x-forwarded-for", "").split(",")[0].strip()
    return first_hop or None


def verify_turnstile(
    client: httpx.Client,
    *,
    secret: str | None,
    token: str,
    remote_ip: str | None,
    allowed_hostnames: Collection[str],
    action: str = START_EXAM_ACTION,
) -> None:
    """Confirm ``token`` with Cloudflare; raise ``TurnstileError`` unless it passes."""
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
    hostname = str(result.get("hostname", "")).lower()
    if hostname not in {h.lower() for h in allowed_hostnames}:
        raise TurnstileError(f"token was made on an unlisted hostname ({hostname or 'none'})")
    if result.get("action") != action:
        raise TurnstileError("token was made for another action")
