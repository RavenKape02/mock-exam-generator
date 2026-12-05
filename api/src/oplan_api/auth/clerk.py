"""Clerk session tokens: where they come from and how they are checked.

Clerk signs a short-lived session JWT (about 60 seconds) for the signed-in
browser. The API checks it on every request against the instance's public
keys. No Clerk SDK is needed: PyJWT does the checking (BACKEND_PLAN section 10).
"""

from __future__ import annotations

import base64
import binascii

from oplan_api.config import Settings


def issuer_from_publishable_key(publishable_key: str) -> str:
    """The token issuer (``https://<frontend api host>``) encoded in a publishable key.

    A key looks like ``pk_test_<base64 of "<host>$">``. This is the same
    derivation the web app uses to find the Frontend API. Raises ``ValueError``
    (without repeating the key) when the key does not have that shape.
    """
    parts = publishable_key.strip().split("_", 2)
    if len(parts) != 3 or parts[0] != "pk" or parts[1] not in {"test", "live"}:
        raise ValueError("CLERK_PUBLISHABLE_KEY must look like pk_test_... or pk_live_...")
    encoded = parts[2]
    try:
        decoded = base64.b64decode(encoded + "=" * (-len(encoded) % 4), validate=True)
        host_and_marker = decoded.decode("ascii")
    except (binascii.Error, UnicodeDecodeError):
        raise ValueError("CLERK_PUBLISHABLE_KEY does not encode a Clerk host") from None
    host = host_and_marker.removesuffix("$")
    if (
        host == host_and_marker
        or not host
        or any(ch in host for ch in "/:@ \t\r\n")
        or "." not in host
    ):
        raise ValueError("CLERK_PUBLISHABLE_KEY does not encode a Clerk host")
    return f"https://{host}"


def resolve_issuer(settings: Settings) -> str | None:
    """``CLERK_ISSUER`` if set, else the issuer derived from the publishable key.

    ``None`` when neither is configured (sign-in is then not available).
    """
    if settings.clerk_issuer:
        return settings.clerk_issuer.rstrip("/")
    if settings.clerk_publishable_key:
        return issuer_from_publishable_key(settings.clerk_publishable_key)
    return None
