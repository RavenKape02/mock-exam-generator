"""The rollback-per-test fixture: commits stay inside the test, then vanish."""

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Connection, Engine, text
from sqlalchemy.orm import Session

from oplan_api.db import DbSession

PROBE_TABLE = "fixture_probe"


def table_exists(connection: Connection, name: str) -> bool:
    return (
        connection.execute(text("SELECT to_regclass(:name)"), {"name": name}).scalar() is not None
    )


def test_commit_inside_a_test_is_visible_to_that_test(
    db_session: Session, db_connection: Connection
) -> None:
    db_session.execute(text(f"CREATE TABLE {PROBE_TABLE} (id integer PRIMARY KEY)"))
    db_session.execute(text(f"INSERT INTO {PROBE_TABLE} VALUES (1)"))
    db_session.commit()

    assert db_session.execute(text(f"SELECT count(*) FROM {PROBE_TABLE}")).scalar_one() == 1
    assert table_exists(db_connection, PROBE_TABLE)


def test_nothing_leaks_from_another_test(db_engine: Engine, db_connection: Connection) -> None:
    # Whichever order the tests run in, the table made above never survives.
    assert not table_exists(db_connection, PROBE_TABLE)
    with db_engine.connect() as fresh:
        assert not table_exists(fresh, PROBE_TABLE)


def test_a_rolled_back_savepoint_keeps_earlier_commits(db_session: Session) -> None:
    db_session.execute(text(f"CREATE TABLE {PROBE_TABLE} (id integer PRIMARY KEY)"))
    db_session.commit()
    db_session.execute(text(f"INSERT INTO {PROBE_TABLE} VALUES (1)"))
    db_session.rollback()

    assert db_session.execute(text(f"SELECT count(*) FROM {PROBE_TABLE}")).scalar_one() == 0


def test_the_app_gets_the_test_session(db_app: FastAPI, db_session: Session) -> None:
    @db_app.post("/api/_probe")
    def write(db: DbSession) -> dict[str, int]:
        db.execute(text(f"CREATE TABLE {PROBE_TABLE} (id integer PRIMARY KEY)"))
        db.execute(text(f"INSERT INTO {PROBE_TABLE} VALUES (7)"))
        db.commit()
        return {"rows": db.execute(text(f"SELECT count(*) FROM {PROBE_TABLE}")).scalar_one()}

    with TestClient(db_app) as client:
        response = client.post("/api/_probe")

    assert response.status_code == 200
    assert response.json() == {"rows": 1}
    # The app's commit landed in the test's transaction, so the test can read it.
    assert db_session.execute(text(f"SELECT id FROM {PROBE_TABLE}")).scalar_one() == 7


def test_the_schema_is_migrated(db_connection: Connection) -> None:
    assert table_exists(db_connection, "alembic_version")
