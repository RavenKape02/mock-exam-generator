"""Clerk session tokens: where they come from and how they are checked.

Clerk signs a short-lived session JWT (about 60 seconds) for the signed-in
browser. The API checks it on every request against the instance's public
keys. No Clerk SDK is needed: PyJWT does the checking (BACKEND_PLAN section 10).
"""

from __future__ import annotations

import base64
import binascii
import re
from collections.abc import Callable, Iterable
from dataclasses import dataclass
from typing import Any

import jwt
from jwt import PyJWKClient, PyJWKClientConnectionError

from oplan_api.config import Settings

# Clerk user ids; the users table has the same CHECK.
USER_ID = re.compile(r"^user_[A-Za-z0-9]+$")
# Keys are refetched at most hourly, and at once when a token names an unknown key id.
JWKS_CACHE_SECONDS = 3600
JWKS_TIMEOUT_SECONDS = 5
REQUIRED_CLAIMS = ["exp", "nbf", "iat", "sub", "iss"]

# Takes the raw token and returns the public key that should have signed it.
KeyResolver = Callable[[str], Any]


class InvalidTokenError(Exception):
    """The token is missing, malformed, expired, forged or not meant for us.

    The message is a short reason for the logs. It never contains the token.
    """


class AuthUnavailableError(Exception):
    """Clerk's public keys could not be fetched, so no token can be checked right now."""


@dataclass(frozen=True, slots=True)
class ClerkSession:
    """What the API keeps from a verified session token."""

    user_id: str
    session_id: str | None
    authorized_party: str | None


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
    except binascii.Error, UnicodeDecodeError:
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


def jwks_key_resolver(issuer: str) -> KeyResolver:
    """A resolver backed by the issuer's JWKS, cached for an hour.

    ``PyJWKClient`` refetches the key set when a token names a key id it does
    not have, so a key rotation at Clerk needs no restart.
    """
    client = PyJWKClient(
        f"{issuer}/.well-known/jwks.json",
        cache_jwk_set=True,
        lifespan=JWKS_CACHE_SECONDS,
        timeout=JWKS_TIMEOUT_SECONDS,
    )

    def resolve(token: str) -> Any:
        return client.get_signing_key_from_jwt(token).key

    return resolve


class ClerkVerifier:
    """Checks Clerk session tokens for one Clerk instance."""

    def __init__(
        self,
        issuer: str,
        *,
        leeway_seconds: int = 5,
        authorized_parties: Iterable[str] = (),
        key_resolver: KeyResolver | None = None,
    ) -> None:
        self.issuer = issuer
        self.leeway_seconds = leeway_seconds
        self.authorized_parties = frozenset(p.rstrip("/") for p in authorized_parties)
        self._resolve_key = key_resolver or jwks_key_resolver(issuer)

    def verify(self, token: str) -> ClerkSession:
        """Return the session in ``token``, or raise ``InvalidTokenError``.

        The signature must be RS256 by one of the instance's keys, ``iss`` must
        be this instance, ``exp``/``nbf``/``iat`` must hold (with a few seconds
        of leeway for clock drift), and ``sub`` must be a Clerk user id.
        When the token names an authorized party (``azp``, the origin it was
        minted for), that origin must be in ``CLERK_AUTHORIZED_PARTIES``, so a
        token taken from another site that uses the same Clerk instance fails.
        Raises ``AuthUnavailableError`` when the keys cannot be fetched.
        """
        try:
            key = self._resolve_key(token)
            claims = jwt.decode(
                token,
                key,
                algorithms=["RS256"],
                issuer=self.issuer,
                leeway=self.leeway_seconds,
                options={"require": REQUIRED_CLAIMS},
            )
        except PyJWKClientConnectionError:
            raise AuthUnavailableError("could not fetch Clerk's signing keys") from None
        except jwt.PyJWTError as exc:
            raise InvalidTokenError(type(exc).__name__) from None

        user_id = claims.get("sub")
        if not isinstance(user_id, str) or not USER_ID.fullmatch(user_id):
            raise InvalidTokenError("subject is not a Clerk user id")
        party = claims.get("azp")
        if party is not None and not self._party_allowed(party):
            raise InvalidTokenError("authorized party is not allowed")
        session_id = claims.get("sid")
        return ClerkSession(
            user_id=user_id,
            session_id=session_id if isinstance(session_id, str) else None,
            authorized_party=party,
        )

    def _party_allowed(self, party: object) -> bool:
        return isinstance(party, str) and party.rstrip("/") in self.authorized_parties


def build_verifier(settings: Settings) -> ClerkVerifier | None:
    """The verifier for the configured Clerk instance, or ``None`` when none is set up."""
    issuer = resolve_issuer(settings)
    if issuer is None:
        return None
    return ClerkVerifier(
        issuer,
        leeway_seconds=settings.clerk_jwt_leeway_seconds,
        authorized_parties=settings.clerk_authorized_parties,
    )
