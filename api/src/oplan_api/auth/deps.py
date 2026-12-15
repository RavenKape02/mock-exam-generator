"""FastAPI dependencies for signed-in routes.

``CurrentUser`` checks the Clerk session token and returns the ``users`` row,
creating it the first time a Clerk user is seen. Only the Clerk id is stored.
"""

from __future__ import annotations

import logging
from datetime import timedelta
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy import delete, func
from sqlalchemy.dialects.postgresql import insert

from oplan_api.auth.clerk import (
    AuthUnavailableError,
    ClerkSession,
    ClerkVerifier,
    InvalidTokenError,
)
from oplan_api.config import Settings
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.models import DeletedUser, User
from oplan_api.services.timeutil import utc_now

logger = logging.getLogger(__name__)

# last_active_at is written at most this often, so most requests only read the row.
ACTIVITY_GRANULARITY = timedelta(minutes=5)
BEARER_CHALLENGE = {"WWW-Authenticate": "Bearer"}


def _unauthenticated(message: str | None = None) -> AppError:
    return AppError(401, "unauthenticated", message, headers=BEARER_CHALLENGE)


def bearer_token(request: Request) -> str:
    """The token from ``Authorization: Bearer <token>``; 401 when there is none."""
    header = request.headers.get("Authorization", "")
    scheme, _, token = header.partition(" ")
    token = token.strip()
    if scheme.lower() != "bearer" or not token:
        raise _unauthenticated()
    return token


def clerk_verifier(request: Request) -> ClerkVerifier:
    """The app's verifier; 503 when Clerk is not configured on this server."""
    verifier: ClerkVerifier | None = getattr(request.app.state, "clerk_verifier", None)
    if verifier is None:
        raise AppError(503, "unavailable", "Sign-in is not set up on this server.")
    return verifier


def clerk_session(
    token: Annotated[str, Depends(bearer_token)],
    verifier: Annotated[ClerkVerifier, Depends(clerk_verifier)],
) -> ClerkSession:
    """The verified session; 401 for a bad token, 503 when Clerk's keys are unreachable."""
    try:
        return verifier.verify(token)
    except InvalidTokenError as exc:
        # The reason is a short label such as "ExpiredSignatureError"; never log the token.
        logger.info("rejected session token: %s", exc)
        raise _unauthenticated() from None
    except AuthUnavailableError:
        logger.warning("could not fetch Clerk's signing keys")
        raise AppError(503, "unavailable", "Sign-in is unavailable right now.") from None


def current_user(session: Annotated[ClerkSession, Depends(clerk_session)], db: DbSession) -> User:
    """The signed-in user's row, created on first sight.

    Most requests only read: when the row exists and ``last_active_at`` is less
    than five minutes old, it is returned as it is, with no write and no commit.
    Otherwise one statement inserts the row or bumps ``last_active_at``. Two
    first requests at once cannot clash, because the insert is an upsert. A
    Clerk id whose account was just deleted is refused (its session tokens stay
    valid for about a minute), so a request from another open tab cannot
    re-create the row.

    The tombstone is checked twice. The first check runs before anything else.
    A request that arrives while the deletion is still in flight passes it (the
    tombstone is not committed yet), and its upsert waits on the row lock until
    the deletion commits, then inserts a fresh row. The second check runs after
    the upsert, so it sees the committed tombstone and removes that row again.
    A fresh row skips the upsert, so such a request goes on to the route, whose
    first write then fails on the deleted row. That window is under a second
    and only the person deleting their own account can hit it.
    """
    if db.get(DeletedUser, session.user_id) is not None:
        raise _unauthenticated()
    user = db.get(User, session.user_id)
    if user is not None and user.last_active_at >= utc_now() - ACTIVITY_GRANULARITY:
        return user
    stmt = (
        insert(User)
        .values(clerk_id=session.user_id)
        .on_conflict_do_update(
            index_elements=[User.clerk_id],
            set_={"last_active_at": func.now()},
            where=User.last_active_at < func.now() - ACTIVITY_GRANULARITY,
        )
    )
    db.execute(stmt)
    db.commit()
    if db.get(DeletedUser, session.user_id, populate_existing=True) is not None:
        db.execute(delete(User).where(User.clerk_id == session.user_id))
        db.commit()
        raise _unauthenticated()
    user = db.get(User, session.user_id, populate_existing=True)
    if user is None:  # deleted between the upsert and the read
        raise _unauthenticated()
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def is_admin(user_id: str, settings: Settings) -> bool:
    """Whether a Clerk user id is listed in ``ADMIN_CLERK_IDS``."""
    return user_id in settings.admin_clerk_ids


def require_admin(user: CurrentUser, settings: AppSettings) -> User:
    """The signed-in user, if they are an admin; 403 ``forbidden`` otherwise.

    This server-side check is what protects admin data. ``GET /api/me`` also
    returns the role, but only so the web app can hide admin links.
    """
    if not is_admin(user.clerk_id, settings):
        raise AppError(403, "forbidden")
    return user


AdminUser = Annotated[User, Depends(require_admin)]
