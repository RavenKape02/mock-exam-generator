"""Shared fixtures. Tests never read the real .env files or the real bank.

Database tests use the ``oplan_test`` database of the compose Postgres (or
``TEST_DATABASE_URL``). The schema is rebuilt with ``alembic upgrade head`` once
per run, and every test runs inside a transaction that is rolled back at the
end, so no test sees another's data. When the database is not reachable,
database tests are skipped, unless ``OPLAN_REQUIRE_DB=1`` (set it in CI) turns
that into a failure.
"""

import os
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import pytest
from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Connection, Engine, create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.db import get_db, normalize_database_url
from oplan_api.main import create_app
from tests.tokens import TokenFactory

API_DIR = Path(__file__).resolve().parents[1]
# The compose Postgres (compose.yaml). Its throwaway login exists only there.
DEFAULT_TEST_DATABASE_URL = "postgresql+psycopg://oplan:oplan@127.0.0.1:5434/oplan_test"


def make_settings(**overrides: Any) -> Settings:
    """Settings for tests: no env files, ``APP_ENV=test`` unless overridden.

    No web app is served unless a test passes its own ``static_dir``, so a local
    ``web-app/build`` never changes what the API tests see.
    """
    values: dict[str, Any] = {"app_env": "test", "static_dir": None}
    values.update(overrides)
    return Settings(_env_file=None, **values)


def alembic_config(connection: Connection | None = None) -> Config:
    """An Alembic config for api/alembic.ini that runs on ``connection`` if given."""
    config = Config(API_DIR / "alembic.ini")
    config.attributes["configure_logger"] = False
    if connection is not None:
        config.attributes["connection"] = connection
    return config


def resolve_test_database_url() -> URL:
    """The test database URL. It must name a ``*_test`` database, since tests rebuild it."""
    url = normalize_database_url(os.environ.get("TEST_DATABASE_URL") or DEFAULT_TEST_DATABASE_URL)
    if not (url.database or "").endswith("_test"):
        pytest.exit(
            "TEST_DATABASE_URL must name a database ending in _test, because the "
            f"tests drop and rebuild its schema (got {url.database!r})",
            returncode=2,
        )
    return url


def _reset_schema(engine: Engine) -> None:
    """Drop everything in ``public`` and migrate to head, so every run starts clean."""
    with engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE"))
        conn.execute(text("CREATE SCHEMA public"))
        command.upgrade(alembic_config(conn), "head")


@pytest.fixture(autouse=True)
def _isolate_settings_env(monkeypatch: pytest.MonkeyPatch) -> None:
    """Drop every settings variable from the real environment for each test.

    ``Settings(_env_file=None)`` still reads ``os.environ``, so a ``DATABASE_URL``
    or ``APP_ENV`` exported in the shell (or set by CI) would leak into tests.
    ``TEST_DATABASE_URL`` stays: it is how the tests find their own database.
    """
    for name in Settings.model_fields:
        if name == "test_database_url":
            continue
        monkeypatch.delenv(name.upper(), raising=False)
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def settings() -> Settings:
    return make_settings()


@pytest.fixture
def app(settings: Settings) -> FastAPI:
    return create_app(settings)


@pytest.fixture
def client(app: FastAPI) -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="session")
def db_url() -> URL:
    return resolve_test_database_url()


@pytest.fixture(scope="session")
def db_engine(db_url: URL) -> Iterator[Engine]:
    """An engine on the migrated test database (skips the test if it is down)."""
    engine = create_engine(db_url, connect_args={"connect_timeout": 5})
    try:
        with engine.connect():
            pass
    except OperationalError:
        engine.dispose()
        where = db_url.render_as_string(hide_password=True)
        message = f"test database not reachable at {where}; start it: docker compose up -d --wait"
        if os.environ.get("OPLAN_REQUIRE_DB") == "1":
            pytest.fail(message)
        pytest.skip(message)
    _reset_schema(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def db_connection(db_engine: Engine) -> Iterator[Connection]:
    """A connection inside an outer transaction that is always rolled back."""
    with db_engine.connect() as connection:
        transaction = connection.begin()
        try:
            yield connection
        finally:
            if transaction.is_active:
                transaction.rollback()


@pytest.fixture
def db_session(db_connection: Connection) -> Iterator[Session]:
    """A session whose ``commit()`` only releases a savepoint inside the test's transaction."""
    session = Session(
        bind=db_connection,
        join_transaction_mode="create_savepoint",
        expire_on_commit=False,
    )
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def db_app(app: FastAPI, db_session: Session) -> Iterator[FastAPI]:
    """The app with ``get_db`` handing out the test's session."""

    def _test_db() -> Iterator[Session]:
        # Each request starts on its own savepoint, as a real request starts its own
        # transaction. A rollback in a route then undoes only that request's writes,
        # never the rows the test set up (a fresh user's request does not commit).
        db_session.commit()
        yield db_session

    app.dependency_overrides[get_db] = _test_db
    yield app
    app.dependency_overrides.pop(get_db, None)


@pytest.fixture
def db_client(db_app: FastAPI) -> Iterator[TestClient]:
    with TestClient(db_app) as test_client:
        yield test_client


@pytest.fixture(scope="session")
def tokens() -> TokenFactory:
    """Mints made-up Clerk session tokens (one key pair per test run)."""
    return TokenFactory()


@pytest.fixture
def auth_app(db_app: FastAPI, tokens: TokenFactory) -> FastAPI:
    """The database app, trusting ``tokens`` instead of Clerk's JWKS."""
    db_app.state.clerk_verifier = tokens.verifier()
    return db_app


@pytest.fixture
def auth_client(auth_app: FastAPI) -> Iterator[TestClient]:
    with TestClient(auth_app) as test_client:
        yield test_client
