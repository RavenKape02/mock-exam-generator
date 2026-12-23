"""Per-user rate limits for the expensive and write routes, kept in process.

Each uvicorn worker keeps its own token buckets, keyed by the Clerk user id
from the verified session token, so a limit runs before ``current_user``
touches the database (and, for ``POST /exams``, before the Turnstile call).
With two workers a user gets up to twice the rate, which is fine at this scale:
the point is that one client cannot keep a worker's connections busy.

A request over the limit gets 429 ``rate_limited`` with ``Retry-After``.
"""

from __future__ import annotations

import math
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, FastAPI, Request

from oplan_api.auth.clerk import ClerkSession
from oplan_api.auth.deps import clerk_session
from oplan_api.errors import AppError


@dataclass(frozen=True, slots=True)
class Limit:
    """A bucket of ``capacity`` requests that refills at ``per_second``."""

    capacity: float
    per_second: float


# The new-exam page asks for a plan each time a choice changes.
PLAN_LIMIT = Limit(capacity=30, per_second=1.0)
# Starting an exam also passes Turnstile; a few retries are plenty.
START_LIMIT = Limit(capacity=10, per_second=0.2)
# Progress saves (a debounce, a 30 s tick and keepalives), submits, abandons, settings.
WRITE_LIMIT = Limit(capacity=60, per_second=2.0)
# Question reports: a handful while reviewing is normal, a stream of them is not.
REPORT_LIMIT = Limit(capacity=20, per_second=0.2)
# Learn's background sends: one after each answer when the signal is good.
LEARN_LIMIT = Limit(capacity=60, per_second=1.0)
# A new Quick 5 has no Turnstile check, so it is held to the pace of an exam start.
QUICK_LIMIT = Limit(capacity=10, per_second=0.2)

# Past this many buckets, idle (full) ones are dropped; a flood of ids clears them all.
MAX_BUCKETS = 10_000


class RateLimiter:
    """Thread-safe token buckets (sync routes run in a thread pool)."""

    def __init__(self, max_buckets: int = MAX_BUCKETS) -> None:
        self._buckets: dict[tuple[str, str], tuple[float, float, Limit]] = {}
        self._lock = threading.Lock()
        self._max_buckets = max_buckets

    def wait_seconds(self, name: str, key: str, limit: Limit, now: float | None = None) -> float:
        """Take one request from the bucket; 0 when allowed, else the seconds until it would be."""
        moment = time.monotonic() if now is None else now
        with self._lock:
            tokens, last, _ = self._buckets.get((name, key), (limit.capacity, moment, limit))
            tokens = min(limit.capacity, tokens + (moment - last) * limit.per_second)
            allowed = tokens >= 1
            if allowed:
                tokens -= 1
            self._buckets[(name, key)] = (tokens, moment, limit)
            if len(self._buckets) > self._max_buckets:
                self._prune(moment)
            return 0.0 if allowed else (1 - tokens) / limit.per_second

    def _prune(self, now: float) -> None:
        full = [
            bucket
            for bucket, (tokens, last, limit) in self._buckets.items()
            if tokens + (now - last) * limit.per_second >= limit.capacity
        ]
        for bucket in full:
            del self._buckets[bucket]
        if len(self._buckets) > self._max_buckets:
            self._buckets.clear()


def init_rate_limiter(app: FastAPI) -> None:
    app.state.rate_limiter = RateLimiter()


def rate_limit(name: str, limit: Limit) -> Callable[..., None]:
    """A route dependency that allows ``limit`` requests per user for bucket ``name``."""

    def check(request: Request, session: Annotated[ClerkSession, Depends(clerk_session)]) -> None:
        limiter: RateLimiter | None = getattr(request.app.state, "rate_limiter", None)
        if limiter is None:
            return
        wait = limiter.wait_seconds(name, session.user_id, limit)
        if wait > 0:
            raise AppError(429, "rate_limited", headers={"Retry-After": str(math.ceil(wait))})

    return check


PlanRateLimit = Depends(rate_limit("plan", PLAN_LIMIT))
StartRateLimit = Depends(rate_limit("start", START_LIMIT))
WriteRateLimit = Depends(rate_limit("write", WRITE_LIMIT))
ReportRateLimit = Depends(rate_limit("report", REPORT_LIMIT))
LearnRateLimit = Depends(rate_limit("learn", LEARN_LIMIT))
QuickRateLimit = Depends(rate_limit("quick", QUICK_LIMIT))
