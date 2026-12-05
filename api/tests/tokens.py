"""Made-up Clerk session tokens for tests.

A fresh RSA key pair is made once per test run. ``TokenFactory.verifier()``
returns a ``ClerkVerifier`` that trusts that key instead of fetching Clerk's
JWKS, so no test talks to Clerk, and tokens can be minted with any claims:
expired, not yet valid, from the wrong issuer or party, or tampered with.
"""

import time
from collections.abc import Iterable, Mapping
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa

from oplan_api.auth.clerk import ClerkVerifier

ISSUER = "https://made-up.clerk.example"
PARTY = "http://localhost:5173"
KEY_ID = "made-up-key-1"


def new_private_key() -> rsa.RSAPrivateKey:
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)


class TokenFactory:
    """Mints RS256 session tokens and verifies them with the matching public key."""

    def __init__(self) -> None:
        self.private_key = new_private_key()
        self.public_key = self.private_key.public_key()

    def resolve_key(self, token: str) -> Any:
        """Stands in for the JWKS lookup: only ``KEY_ID`` is known."""
        if jwt.get_unverified_header(token).get("kid") != KEY_ID:
            raise jwt.PyJWKClientError("Unable to find a signing key that matches")
        return self.public_key

    def verifier(
        self, *, issuer: str = ISSUER, parties: Iterable[str] = (PARTY,), leeway: int = 5
    ) -> ClerkVerifier:
        return ClerkVerifier(
            issuer,
            leeway_seconds=leeway,
            authorized_parties=parties,
            key_resolver=self.resolve_key,
        )

    def claims(
        self,
        sub: str = "user_test1",
        *,
        issuer: str = ISSUER,
        azp: str | None = PARTY,
        exp_in: int = 60,
        nbf_in: int = -10,
        iat_in: int = 0,
    ) -> dict[str, Any]:
        """Claims like Clerk's, with times relative to now (seconds)."""
        now = int(time.time())
        claims: dict[str, Any] = {
            "sub": sub,
            "iss": issuer,
            "sid": "sess_madeup1",
            "exp": now + exp_in,
            "nbf": now + nbf_in,
            "iat": now + iat_in,
        }
        if azp is not None:
            claims["azp"] = azp
        return claims

    def mint(
        self,
        sub: str = "user_test1",
        *,
        drop: Iterable[str] = (),
        extra: Mapping[str, Any] | None = None,
        key: Any = None,
        kid: str = KEY_ID,
        algorithm: str = "RS256",
        **claim_options: Any,
    ) -> str:
        """A signed token. ``drop`` removes claims; ``key``/``kid`` sign with something else."""
        claims = self.claims(sub, **claim_options)
        for name in drop:
            claims.pop(name, None)
        claims.update(extra or {})
        return jwt.encode(
            claims, key or self.private_key, algorithm=algorithm, headers={"kid": kid}
        )

    def headers(self, sub: str = "user_test1", **options: Any) -> dict[str, str]:
        """An ``Authorization`` header with a fresh token for ``sub``."""
        return {"Authorization": f"Bearer {self.mint(sub, **options)}"}
