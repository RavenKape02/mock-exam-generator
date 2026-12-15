"""Clerk session checks: issuer derivation, token verification and the auth dependencies."""

import base64
import re
from collections.abc import Iterator
from datetime import timedelta

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from fastapi import APIRouter, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Connection, event, func, select, update
from sqlalchemy.orm import Session

from oplan_api.auth.clerk import (
    AuthUnavailableError,
    ClerkVerifier,
    InvalidTokenError,
    build_verifier,
    issuer_from_publishable_key,
    resolve_issuer,
)
from oplan_api.auth.deps import AdminUser, CurrentUser
from oplan_api.config import Settings
from oplan_api.models import DeletedUser, User
from tests.conftest import make_settings
from tests.tokens import ISSUER, PARTY, TokenFactory, new_private_key


def made_up_key(payload: bytes, prefix: str = "pk_test_", pad: bool = False) -> str:
    encoded = base64.b64encode(payload).decode()
    return prefix + (encoded if pad else encoded.rstrip("="))


# --- issuer -----------------------------------------------------------------


@pytest.mark.parametrize("pad", [False, True])
@pytest.mark.parametrize("prefix", ["pk_test_", "pk_live_"])
def test_issuer_comes_from_the_publishable_key(prefix: str, pad: bool) -> None:
    key = made_up_key(b"made-up-42.clerk.accounts.dev$", prefix, pad)

    assert issuer_from_publishable_key(key) == "https://made-up-42.clerk.accounts.dev"


@pytest.mark.parametrize(
    "key",
    [
        "sk_test_" + base64.b64encode(b"made-up.clerk.example$").decode(),  # a secret key
        "pk_test_",
        "pk_test_!!!not-base64!!!",
        made_up_key(b"made-up.clerk.example"),  # no trailing $
        made_up_key(b"https://evil.example/$"),  # a URL, not a host
        made_up_key(b"$"),
        made_up_key(b"\xff\xfe$"),
    ],
)
def test_malformed_publishable_keys_are_rejected_without_echoing_them(key: str) -> None:
    with pytest.raises(ValueError, match="CLERK_PUBLISHABLE_KEY") as caught:
        issuer_from_publishable_key(key)

    assert key not in str(caught.value)


def test_clerk_issuer_overrides_the_derived_one() -> None:
    settings = make_settings(
        clerk_publishable_key=made_up_key(b"made-up.clerk.example$"),
        clerk_issuer="https://clerk.made-up.example/",
    )

    assert resolve_issuer(settings) == "https://clerk.made-up.example"


def test_no_verifier_without_clerk_settings() -> None:
    assert resolve_issuer(make_settings()) is None
    assert build_verifier(make_settings()) is None


def test_verifier_uses_the_configured_parties_and_leeway() -> None:
    settings = make_settings(
        clerk_publishable_key=made_up_key(b"made-up.clerk.example$"),
        clerk_authorized_parties="https://app.example, http://localhost:5173/",
        clerk_jwt_leeway_seconds=9,
    )

    verifier = build_verifier(settings)

    assert verifier is not None
    assert verifier.issuer == "https://made-up.clerk.example"
    assert verifier.leeway_seconds == 9
    assert verifier.authorized_parties == {"https://app.example", "http://localhost:5173"}


# --- token verification -----------------------------------------------------


@pytest.fixture
def verifier(tokens: TokenFactory) -> ClerkVerifier:
    return tokens.verifier()


def test_a_valid_token_gives_the_session(tokens: TokenFactory, verifier: ClerkVerifier) -> None:
    session = verifier.verify(tokens.mint("user_abc123"))

    assert session.user_id == "user_abc123"
    assert session.session_id == "sess_madeup1"
    assert session.authorized_party == PARTY


def test_a_token_without_azp_is_accepted(tokens: TokenFactory, verifier: ClerkVerifier) -> None:
    assert verifier.verify(tokens.mint(azp=None)).authorized_party is None


def test_azp_with_a_trailing_slash_matches(tokens: TokenFactory, verifier: ClerkVerifier) -> None:
    assert verifier.verify(tokens.mint(azp=PARTY + "/")).user_id == "user_test1"


def test_a_token_just_past_exp_passes_within_the_leeway(
    tokens: TokenFactory, verifier: ClerkVerifier
) -> None:
    assert verifier.verify(tokens.mint(exp_in=-2)).user_id == "user_test1"


def tampered(token: str) -> str:
    header, _payload, signature = token.split(".")
    claims = jwt.decode(token, options={"verify_signature": False})
    claims["sub"] = "user_someoneelse"
    forged = base64.urlsafe_b64encode(jwt.api_jws.json.dumps(claims).encode()).rstrip(b"=")
    return f"{header}.{forged.decode()}.{signature}"


def public_pem(tokens: TokenFactory) -> bytes:
    return tokens.public_key.public_bytes(
        serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo
    )


BAD_TOKENS = {
    "expired": lambda t: t.mint(exp_in=-60),
    "not yet valid": lambda t: t.mint(nbf_in=60),
    "wrong issuer": lambda t: t.mint(issuer="https://other.clerk.example"),
    "foreign party": lambda t: t.mint(azp="https://evil.example"),
    "non-string party": lambda t: t.mint(extra={"azp": ["http://localhost:5173"]}),
    "tampered payload": lambda t: tampered(t.mint()),
    "signed by another key": lambda t: t.mint(key=new_private_key()),
    "unknown key id": lambda t: t.mint(kid="someone-elses-key"),
    "HS256 with the public key": lambda t: jwt.encode(
        t.claims(), "x" * 32, algorithm="HS256", headers={"kid": "made-up-key-1"}
    ),
    "alg none": lambda t: jwt.encode(
        t.claims(), None, algorithm="none", headers={"kid": "made-up-key-1"}
    ),
    "no sub": lambda t: t.mint(drop=["sub"]),
    "no exp": lambda t: t.mint(drop=["exp"]),
    "no nbf": lambda t: t.mint(drop=["nbf"]),
    "no iat": lambda t: t.mint(drop=["iat"]),
    "organization subject": lambda t: t.mint("org_123"),
    "subject with symbols": lambda t: t.mint("user_abc'; DROP TABLE users;--"),
    "not a jwt": lambda _t: "not-a-token",
}


@pytest.mark.parametrize("make_token", BAD_TOKENS.values(), ids=BAD_TOKENS.keys())
def test_bad_tokens_are_rejected(tokens: TokenFactory, verifier: ClerkVerifier, make_token) -> None:
    with pytest.raises(InvalidTokenError):
        verifier.verify(make_token(tokens))


def test_the_rejection_reason_never_contains_the_token(
    tokens: TokenFactory, verifier: ClerkVerifier
) -> None:
    token = tokens.mint(exp_in=-60)

    with pytest.raises(InvalidTokenError) as caught:
        verifier.verify(token)

    assert token not in str(caught.value)


def test_unreachable_jwks_is_unavailable_not_invalid(tokens: TokenFactory) -> None:
    def unreachable(_token: str) -> object:
        raise jwt.PyJWKClientConnectionError("made up: connection refused")

    verifier = ClerkVerifier(ISSUER, authorized_parties=[PARTY], key_resolver=unreachable)

    with pytest.raises(AuthUnavailableError):
        verifier.verify(tokens.mint())


def test_the_default_resolver_reads_the_issuers_jwks_with_an_hour_cache(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    made: dict[str, object] = {}

    class FakeJwkClient:
        def __init__(self, uri: str, **options: object) -> None:
            made.update(uri=uri, **options)

    monkeypatch.setattr("oplan_api.auth.clerk.PyJWKClient", FakeJwkClient)

    ClerkVerifier("https://made-up.clerk.example")

    assert made["uri"] == "https://made-up.clerk.example/.well-known/jwks.json"
    assert made["cache_jwk_set"] is True
    assert made["lifespan"] == 3600


# --- dependencies -----------------------------------------------------------

ADMIN_ID = "user_admin1"


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID)


def add_probe_routes(app: FastAPI) -> None:
    router = APIRouter()

    @router.get("/api/probe/whoami")
    def whoami(user: CurrentUser) -> dict[str, str]:
        return {"clerkId": user.clerk_id}

    @router.get("/api/probe/admin")
    def admin_only(user: AdminUser) -> dict[str, str]:
        return {"clerkId": user.clerk_id}

    app.include_router(router)


@pytest.fixture
def probe(auth_app: FastAPI) -> Iterator[TestClient]:
    add_probe_routes(auth_app)
    with TestClient(auth_app) as test_client:
        yield test_client


def assert_unauthenticated(response) -> None:
    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"
    assert response.headers["www-authenticate"] == "Bearer"


def test_no_authorization_header_is_401(probe: TestClient) -> None:
    assert_unauthenticated(probe.get("/api/probe/whoami"))


@pytest.mark.parametrize("header", ["Basic dXNlcjpwYXNz", "Bearer", "Bearer   ", "token"])
def test_a_non_bearer_header_is_401(probe: TestClient, header: str) -> None:
    assert_unauthenticated(probe.get("/api/probe/whoami", headers={"Authorization": header}))


def test_a_bad_token_is_401(probe: TestClient, tokens: TokenFactory) -> None:
    response = probe.get("/api/probe/whoami", headers=tokens.headers(exp_in=-60))

    assert_unauthenticated(response)


def test_the_bearer_scheme_is_case_insensitive(probe: TestClient, tokens: TokenFactory) -> None:
    headers = {"Authorization": f"bearer {tokens.mint('user_lower1')}"}

    assert probe.get("/api/probe/whoami", headers=headers).json() == {"clerkId": "user_lower1"}


def test_sign_in_not_configured_is_503(db_app: FastAPI, tokens: TokenFactory) -> None:
    add_probe_routes(db_app)
    db_app.state.clerk_verifier = None
    with TestClient(db_app) as client:
        response = client.get("/api/probe/whoami", headers=tokens.headers())

    assert response.status_code == 503
    assert response.json()["code"] == "unavailable"


def test_unreachable_jwks_is_503(auth_app: FastAPI, tokens: TokenFactory) -> None:
    def unreachable(_token: str) -> object:
        raise jwt.PyJWKClientConnectionError("made up: connection refused")

    add_probe_routes(auth_app)
    auth_app.state.clerk_verifier = ClerkVerifier(ISSUER, key_resolver=unreachable)
    with TestClient(auth_app) as client:
        response = client.get("/api/probe/whoami", headers=tokens.headers())

    assert response.status_code == 503


def test_first_sight_creates_the_user_row_with_defaults(
    probe: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    response = probe.get("/api/probe/whoami", headers=tokens.headers("user_new1"))

    assert response.status_code == 200
    assert response.json() == {"clerkId": "user_new1"}
    user = db_session.get(User, "user_new1")
    assert user is not None
    assert user.default_count == 60
    assert user.timer_on_by_default is True
    assert user.is_test_account is False


def test_repeat_requests_keep_one_row(
    probe: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    for _ in range(3):
        assert (
            probe.get("/api/probe/whoami", headers=tokens.headers("user_rep1")).status_code == 200
        )

    count = db_session.scalar(
        select(func.count()).select_from(User).where(User.clerk_id == "user_rep1")
    )
    assert count == 1


@pytest.mark.parametrize(("minutes_ago", "bumped"), [(10, True), (1, False)])
def test_last_active_is_bumped_at_most_every_five_minutes(
    probe: TestClient, tokens: TokenFactory, db_session: Session, minutes_ago: int, bumped: bool
) -> None:
    db_session.add(User(clerk_id="user_idle1"))
    db_session.flush()
    db_session.execute(
        update(User)
        .where(User.clerk_id == "user_idle1")
        .values(last_active_at=func.now() - timedelta(minutes=minutes_ago))
    )
    db_session.flush()
    before = db_session.scalar(select(User.last_active_at).where(User.clerk_id == "user_idle1"))

    probe.get("/api/probe/whoami", headers=tokens.headers("user_idle1"))

    after = db_session.scalar(select(User.last_active_at).where(User.clerk_id == "user_idle1"))
    now = db_session.scalar(select(func.now()))
    assert (after == now) is bumped
    assert (after == before) is not bumped


def _user_active(db_session: Session, clerk_id: str, minutes_ago: int) -> None:
    db_session.add(
        User(clerk_id=clerk_id, last_active_at=func.now() - timedelta(minutes=minutes_ago))
    )
    db_session.flush()


USERS_WRITE = re.compile(r"^\s*(INSERT INTO|UPDATE|DELETE FROM) users\b", re.IGNORECASE)


@pytest.fixture
def users_writes(db_connection: Connection) -> Iterator[list[str]]:
    """Every statement that writes the users table while the test runs."""
    seen: list[str] = []

    def record(_conn, _cursor, statement: str, *_args: object) -> None:
        if USERS_WRITE.match(statement):
            seen.append(statement)

    event.listen(db_connection, "before_cursor_execute", record)
    yield seen
    event.remove(db_connection, "before_cursor_execute", record)


def test_fresh_user_is_not_written(
    probe: TestClient, tokens: TokenFactory, db_session: Session, users_writes: list[str]
) -> None:
    _user_active(db_session, "user_fresh1", minutes_ago=1)
    before = db_session.scalar(select(User.last_active_at).where(User.clerk_id == "user_fresh1"))
    users_writes.clear()

    response = probe.get("/api/probe/whoami", headers=tokens.headers("user_fresh1"))

    assert response.json() == {"clerkId": "user_fresh1"}
    assert users_writes == []
    after = db_session.scalar(select(User.last_active_at).where(User.clerk_id == "user_fresh1"))
    assert after == before


def test_stale_user_is_bumped(
    probe: TestClient, tokens: TokenFactory, db_session: Session, users_writes: list[str]
) -> None:
    _user_active(db_session, "user_stale1", minutes_ago=6)
    users_writes.clear()

    response = probe.get("/api/probe/whoami", headers=tokens.headers("user_stale1"))

    assert response.json() == {"clerkId": "user_stale1"}
    assert len(users_writes) == 1
    after = db_session.scalar(select(User.last_active_at).where(User.clerk_id == "user_stale1"))
    assert after == db_session.scalar(select(func.now()))


@pytest.mark.parametrize("minutes_ago", [1, 10])
def test_a_tombstone_refuses_the_user_even_with_a_row(
    probe: TestClient, tokens: TokenFactory, db_session: Session, minutes_ago: int
) -> None:
    _user_active(db_session, "user_gone1", minutes_ago=minutes_ago)
    db_session.add(DeletedUser(clerk_id="user_gone1"))
    db_session.flush()

    assert_unauthenticated(probe.get("/api/probe/whoami", headers=tokens.headers("user_gone1")))


def test_admin_route_rejects_a_student(probe: TestClient, tokens: TokenFactory) -> None:
    response = probe.get("/api/probe/admin", headers=tokens.headers("user_student1"))

    assert response.status_code == 403
    assert response.json()["code"] == "forbidden"


def test_admin_route_accepts_a_listed_admin(probe: TestClient, tokens: TokenFactory) -> None:
    response = probe.get("/api/probe/admin", headers=tokens.headers(ADMIN_ID))

    assert response.status_code == 200
    assert response.json() == {"clerkId": ADMIN_ID}


def test_admin_route_needs_a_token(probe: TestClient) -> None:
    assert_unauthenticated(probe.get("/api/probe/admin"))
