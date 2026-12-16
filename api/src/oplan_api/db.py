"""Database engine, sessions and the request-scoped session dependency.

The API uses sync SQLAlchemy 2.0 on psycopg 3: routes are plain ``def``
functions that FastAPI runs in its thread pool. A route takes a session with
``db: DbSession`` and commits its own work; anything not committed is rolled
back when the request ends.

``DATABASE_URL`` may be in Heroku's ``postgres://`` form; ``normalize_database_url``
turns every accepted form into a ``postgresql+psycopg://`` URL. Alembic and the
bank loader go through the same function, so all three read the URL the same way.
"""

from __future__ import annotations

from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, FastAPI, Request
from sqlalchemy import Connection, Engine, create_engine, text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import ArgumentError
from sqlalchemy.orm import Session, sessionmaker

from oplan_api.config import Settings
from oplan_api.errors import AppError

DRIVER = "postgresql+psycopg"
# Schemes accepted in DATABASE_URL. Heroku hands out ``postgres://``, which
# SQLAlchemy no longer accepts on its own.
ACCEPTED_SCHEMES = frozenset({"postgres", "postgresql", DRIVER})


def normalize_database_url(url: str | URL, *, require_ssl: bool = False) -> URL:
    """Return ``url`` with the psycopg 3 driver, and ``sslmode=require`` when asked.

    An ``sslmode`` already in the URL is kept. Errors never repeat the URL,
    because it holds the database password.
    """
    try:
        parsed = make_url(url)
    except ArgumentError:
        raise ValueError("DATABASE_URL is not a valid database URL") from None
    if parsed.drivername not in ACCEPTED_SCHEMES:
        raise ValueError(
            f"DATABASE_URL must be a Postgres URL, not {parsed.drivername!r} "
            f"(use one of {', '.join(sorted(ACCEPTED_SCHEMES))})"
        )
    parsed = parsed.set(drivername=DRIVER)
    if require_ssl and "sslmode" not in parsed.query:
        parsed = parsed.update_query_dict({"sslmode": "require"})
    return parsed


def database_url(settings: Settings) -> URL | None:
    """The app's normalized database URL, or ``None`` when ``DATABASE_URL`` is unset.

    Production always connects with ``sslmode=require`` (Heroku Postgres needs it).
    """
    if settings.database_url is None:
        return None
    return normalize_database_url(
        settings.database_url.get_secret_value(), require_ssl=settings.is_production
    )


CONNECT_TIMEOUT_SECONDS = 10
# How long a request waits for a free pooled connection before it gets 503.
# Well under Heroku's 30 s router timeout, so the client sees a clean error.
POOL_TIMEOUT_SECONDS = 10


def create_db_engine(url: str | URL, *, pool_size: int = 3, max_overflow: int = 2) -> Engine:
    """Make an engine.

    ``pool_pre_ping`` drops connections the server has closed, and the connect
    timeout keeps a request (or the health check) from hanging on a dead host.
    When every pooled connection is busy for ``POOL_TIMEOUT_SECONDS``, the
    request fails with SQLAlchemy's ``TimeoutError``, which answers 503.
    """
    return create_engine(
        normalize_database_url(url),
        pool_size=pool_size,
        max_overflow=max_overflow,
        pool_timeout=POOL_TIMEOUT_SECONDS,
        pool_pre_ping=True,
        connect_args={"connect_timeout": CONNECT_TIMEOUT_SECONDS},
    )


def make_session_factory(engine: Engine) -> sessionmaker[Session]:
    """Sessions whose objects stay readable after a commit (handy when building responses)."""
    return sessionmaker(bind=engine, expire_on_commit=False)


# Limits for the release-phase migrations. A lock the release can't get within
# MIGRATION_LOCK_TIMEOUT fails the release instead of queueing every request
# behind it; Heroku then keeps the old release serving and the owner re-runs it.
MIGRATION_LOCK_TIMEOUT = "5s"
MIGRATION_STATEMENT_TIMEOUT = "120s"


def set_migration_timeouts(connection: Connection) -> None:
    """Set the lock and statement timeouts for the current transaction only.

    ``SET LOCAL`` ends with the transaction, so call this inside one (Alembic's
    ``begin_transaction()``); outside a transaction Postgres ignores it.
    """
    connection.execute(text(f"SET LOCAL lock_timeout = '{MIGRATION_LOCK_TIMEOUT}'"))
    connection.execute(text(f"SET LOCAL statement_timeout = '{MIGRATION_STATEMENT_TIMEOUT}'"))


def init_db(app: FastAPI, settings: Settings) -> None:
    """Attach an engine and a session factory to ``app.state``.

    Without ``DATABASE_URL`` both stay ``None``: the app still starts (useful for
    tests that need no database), and ``get_db`` answers 503. Making the engine
    does not connect, so this never fails because the database is down.
    """
    url = database_url(settings)
    if url is None:
        app.state.db_engine = None
        app.state.session_factory = None
        return
    engine = create_db_engine(
        url, pool_size=settings.db_pool_size, max_overflow=settings.db_max_overflow
    )
    app.state.db_engine = engine
    app.state.session_factory = make_session_factory(engine)


def dispose_db(app: FastAPI) -> None:
    """Close the pool's connections (on shutdown)."""
    engine: Engine | None = getattr(app.state, "db_engine", None)
    if engine is not None:
        engine.dispose()


def get_db(request: Request) -> Iterator[Session]:
    """FastAPI dependency: one session per request, closed (and rolled back) at the end."""
    factory: sessionmaker[Session] | None = getattr(request.app.state, "session_factory", None)
    if factory is None:
        raise AppError(503, "unavailable", "The database is not set up.")
    with factory() as session:
        yield session


DbSession = Annotated[Session, Depends(get_db)]
