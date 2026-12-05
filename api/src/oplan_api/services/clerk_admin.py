"""Clerk's Backend API. The only call the API makes is deleting a user."""

from __future__ import annotations

import logging
from urllib.parse import quote

import httpx

logger = logging.getLogger(__name__)

CLERK_API_URL = "https://api.clerk.com/v1"


class ClerkAdminError(Exception):
    """Clerk did not confirm the change. The message never contains the secret key."""


def delete_clerk_user(client: httpx.Client, secret_key: str | None, user_id: str) -> None:
    """Delete ``user_id`` at Clerk; raise ``ClerkAdminError`` unless Clerk confirms.

    A 404 counts as success: the user is already gone at Clerk, which is the
    outcome we want (for example when a first attempt timed out after Clerk
    had acted on it).
    """
    if not secret_key:
        raise ClerkAdminError("CLERK_SECRET_KEY is not set")
    url = f"{CLERK_API_URL}/users/{quote(user_id, safe='')}"
    try:
        response = client.delete(url, headers={"Authorization": f"Bearer {secret_key}"})
    except httpx.HTTPError as exc:
        raise ClerkAdminError(f"Clerk did not answer ({type(exc).__name__})") from None
    if response.status_code == 404:
        logger.info("Clerk user was already deleted")
        return
    if not response.is_success:
        raise ClerkAdminError(f"Clerk answered {response.status_code}")
