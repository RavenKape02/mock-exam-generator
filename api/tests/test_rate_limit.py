"""Per-user token buckets on the expensive and write routes, and the catalog's memory copy."""

from __future__ import annotations

import uuid

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

import oplan_api.routers.public as public
from oplan_api.models import User
from oplan_api.rate_limit import Limit, RateLimiter
from tests.factories import make_user
from tests.tokens import TokenFactory

LIMIT = Limit(capacity=3, per_second=0.5)


def test_a_bucket_allows_its_capacity_then_says_how_long_to_wait() -> None:
    limiter = RateLimiter()

    waits = [limiter.wait_seconds("plan", "user_a", LIMIT, now=100.0) for _ in range(4)]

    assert waits[:3] == [0.0, 0.0, 0.0]
    assert waits[3] == 2.0  # one token takes 2 s at 0.5 per second


def test_a_bucket_refills_over_time_and_users_do_not_share() -> None:
    limiter = RateLimiter()
    for _ in range(3):
        limiter.wait_seconds("plan", "user_a", LIMIT, now=100.0)

    assert limiter.wait_seconds("plan", "user_b", LIMIT, now=100.0) == 0.0
    assert limiter.wait_seconds("start", "user_a", LIMIT, now=100.0) == 0.0
    assert limiter.wait_seconds("plan", "user_a", LIMIT, now=102.0) == 0.0


def test_idle_buckets_are_dropped_past_the_cap() -> None:
    limiter = RateLimiter(max_buckets=2)
    limiter.wait_seconds("plan", "user_a", LIMIT, now=0.0)
    limiter.wait_seconds("plan", "user_b", LIMIT, now=0.0)

    limiter.wait_seconds("plan", "user_c", LIMIT, now=100.0)

    assert set(limiter._buckets) == {("plan", "user_c")}


class _Exhausted(RateLimiter):
    def wait_seconds(self, name: str, key: str, limit: Limit, now: float | None = None) -> float:
        return 4.2


def test_an_exhausted_limit_is_429_before_the_user_row_is_touched(
    auth_app: FastAPI, tokens: TokenFactory, db_session: Session
) -> None:
    auth_app.state.rate_limiter = _Exhausted()
    client = TestClient(auth_app)

    response = client.delete(f"/api/exams/{uuid.uuid4()}", headers=tokens.headers("user_limited1"))

    assert response.status_code == 429
    assert response.json()["code"] == "rate_limited"
    assert response.headers["retry-after"] == "5"
    count = select(func.count()).select_from(User).where(User.clerk_id == "user_limited1")
    assert db_session.scalar(count) == 0


class _Frozen(RateLimiter):
    """No refill between requests, so the test does not depend on how fast it runs."""

    def wait_seconds(self, name: str, key: str, limit: Limit, now: float | None = None) -> float:
        return super().wait_seconds(name, key, limit, now=1000.0)


def test_the_write_limit_applies_per_user(
    auth_app: FastAPI, auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    auth_app.state.rate_limiter = _Frozen()
    make_user(db_session, clerk_id="user_writer1")
    statuses = [
        auth_client.delete(
            f"/api/exams/{uuid.uuid4()}", headers=tokens.headers("user_writer1")
        ).status_code
        for _ in range(61)
    ]

    assert statuses[:60] == [404] * 60
    assert statuses[60] == 429
    other = auth_client.delete(f"/api/exams/{uuid.uuid4()}", headers=tokens.headers("user_other1"))
    assert other.status_code == 404


def test_the_catalog_is_served_from_memory_within_its_ttl(db_app: FastAPI, monkeypatch) -> None:
    calls = 0
    real = public.load_catalog

    def counting(*args, **kwargs):
        nonlocal calls
        calls += 1
        return real(*args, **kwargs)

    monkeypatch.setattr(public, "load_catalog", counting)
    client = TestClient(db_app)

    first = client.get("/api/catalog").json()
    second = client.get("/api/catalog").json()

    assert first == second
    assert calls == 1
