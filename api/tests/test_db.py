"""The engine, the session factory, the get_db dependency and the migration timeouts.

Only the migration timeout test needs the database.
"""

from typing import Any

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Connection, Engine, text

from oplan_api import db
from oplan_api.db import POOL_TIMEOUT_SECONDS, DbSession, dispose_db, init_db
from oplan_api.main import create_app
from tests.conftest import make_settings

# Port 1 on loopback: nothing listens there. Making an engine never connects,
# so these tests run without a database.
UNREACHABLE = "postgres://user:pw@127.0.0.1:1/nothing"


def add_probe_route(app: FastAPI) -> None:
    """A route that needs a session, to exercise ``get_db``."""

    @app.get("/api/_probe")
    def probe(db: DbSession) -> dict[str, int]:
        return {"one": db.execute(text("SELECT 1")).scalar_one()}


def test_without_database_url_the_app_starts_and_routes_get_503() -> None:
    app = create_app(make_settings())
    add_probe_route(app)

    assert app.state.db_engine is None
    assert app.state.session_factory is None
    with TestClient(app) as client:
        response = client.get("/api/_probe")

    assert response.status_code == 503
    assert response.json() == {
        "code": "unavailable",
        "message": "The database is not set up.",
        "details": {},
    }


def test_engine_uses_pool_settings_and_psycopg() -> None:
    app = FastAPI()
    init_db(app, make_settings(database_url=UNREACHABLE, db_pool_size=3, db_max_overflow=2))
    engine = app.state.db_engine

    try:
        assert engine.url.drivername == "postgresql+psycopg"
        assert engine.pool.size() == 3
        assert engine.pool._max_overflow == 2
        assert engine.pool._pre_ping is True
        assert engine.pool._timeout == POOL_TIMEOUT_SECONDS
        assert app.state.session_factory.kw["bind"] is engine
    finally:
        dispose_db(app)


def test_engine_sets_a_connect_timeout(monkeypatch: pytest.MonkeyPatch) -> None:
    captured: dict[str, Any] = {}

    def fake_create_engine(url: Any, **kwargs: Any) -> object:
        captured.update(kwargs, url=url)
        return object()

    monkeypatch.setattr(db, "create_engine", fake_create_engine)
    db.create_db_engine(UNREACHABLE)

    assert captured["connect_args"] == {"connect_timeout": db.CONNECT_TIMEOUT_SECONDS}
    assert captured["url"].drivername == "postgresql+psycopg"


def test_sessions_keep_objects_readable_after_commit() -> None:
    app = FastAPI()
    init_db(app, make_settings(database_url=UNREACHABLE))

    try:
        assert app.state.session_factory.kw["expire_on_commit"] is False
    finally:
        dispose_db(app)


def test_dispose_without_engine_is_a_no_op() -> None:
    app = FastAPI()
    init_db(app, make_settings())

    dispose_db(app)


def _timeouts(conn: Connection) -> tuple[str, str]:
    lock = conn.execute(text("SHOW lock_timeout")).scalar_one()
    statement = conn.execute(text("SHOW statement_timeout")).scalar_one()
    return lock, statement


def test_migration_timeouts_are_local_to_the_transaction(db_engine: Engine) -> None:
    with db_engine.connect() as conn:
        before = _timeouts(conn)
        conn.commit()

        with conn.begin():
            db.set_migration_timeouts(conn)
            # Postgres shows 120s as "2min".
            assert _timeouts(conn) == ("5s", "2min")

        assert _timeouts(conn) == before
        assert before != ("5s", "2min")
