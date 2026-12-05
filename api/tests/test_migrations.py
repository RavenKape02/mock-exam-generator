"""Migrations go up, down and up again, and say exactly what the models say.

Everything runs inside the test's transaction (Postgres DDL is transactional),
so the shared test schema is untouched afterwards.
"""

from alembic import command
from alembic.script import ScriptDirectory
from sqlalchemy import Connection, text

from oplan_api.models import Base
from tests.conftest import alembic_config

MODELS_SCHEMA = "models_check"


def app_tables(connection: Connection, schema: str = "public") -> set[str]:
    rows = connection.execute(
        text("SELECT tablename FROM pg_tables WHERE schemaname = :schema"), {"schema": schema}
    )
    return {name for (name,) in rows} - {"alembic_version"}


def revision_ids() -> list[str]:
    """Every revision id, oldest first."""
    script = ScriptDirectory.from_config(alembic_config())
    return [rev.revision for rev in reversed(list(script.walk_revisions()))]


def schema_definitions(connection: Connection, schema: str) -> dict[str, str]:
    """Every constraint and index in ``schema``, as Postgres itself prints them.

    ``alembic check`` does not compare CHECK constraints or partial-index
    predicates, so this compares Postgres' own rendering of both sides.
    """
    # Names visible on the search path print without a schema prefix.
    connection.execute(text(f"SET LOCAL search_path TO {schema}"))
    constraints = connection.execute(
        text(
            "SELECT t.relname, c.conname, pg_get_constraintdef(c.oid)"
            " FROM pg_constraint c"
            " JOIN pg_class t ON t.oid = c.conrelid"
            " JOIN pg_namespace n ON n.oid = t.relnamespace"
            " WHERE n.nspname = :schema AND t.relname <> 'alembic_version'"
        ),
        {"schema": schema},
    )
    indexes = connection.execute(
        text(
            "SELECT tablename, indexname, indexdef FROM pg_indexes"
            " WHERE schemaname = :schema AND tablename <> 'alembic_version'"
        ),
        {"schema": schema},
    )
    connection.execute(text("SET LOCAL search_path TO public"))
    definitions = {f"constraint {table}.{name}": sql for table, name, sql in constraints}
    definitions.update(
        {f"index {table}.{name}": sql.replace(f"{schema}.", "") for table, name, sql in indexes}
    )
    return definitions


def test_revisions_are_numbered_in_order() -> None:
    ids = revision_ids()

    assert ids[:16] == [f"{n:04d}" for n in range(1, 17)]
    assert ids == [f"{n:04d}" for n in range(1, len(ids) + 1)]


def test_downgrade_base_removes_every_table(db_connection: Connection) -> None:
    command.downgrade(alembic_config(db_connection), "base")

    assert app_tables(db_connection) == set()


def test_up_down_up_leaves_the_same_schema(db_connection: Connection) -> None:
    before = schema_definitions(db_connection, "public")
    config = alembic_config(db_connection)

    command.downgrade(config, "base")
    command.upgrade(config, "head")

    assert schema_definitions(db_connection, "public") == before
    command.check(config)


def test_every_step_downgrades_and_upgrades(db_connection: Connection) -> None:
    config = alembic_config(db_connection)
    command.downgrade(config, "base")

    seen: set[str] = set()
    for revision in revision_ids():
        command.upgrade(config, revision)
        added = app_tables(db_connection) - seen
        command.downgrade(config, "-1")
        assert app_tables(db_connection) == seen, f"{revision} did not downgrade cleanly"
        command.upgrade(config, revision)
        assert app_tables(db_connection) - seen == added, f"{revision} did not re-upgrade"
        seen |= added

    assert seen == set(Base.metadata.tables)


def test_seed_rows_come_back_after_a_round_trip(db_connection: Connection) -> None:
    def seeds() -> list[tuple[str, str]]:
        rows = db_connection.execute(
            text(
                "SELECT l.slug, s.slug FROM subjects s JOIN levels l ON l.id = s.level_id"
                " ORDER BY l.sort_order, s.sort_order"
            )
        )
        return [tuple(row) for row in rows]

    before = seeds()
    config = alembic_config(db_connection)
    command.downgrade(config, "base")
    command.upgrade(config, "head")

    assert len(before) == 8
    assert seeds() == before


def test_models_create_the_same_constraints_and_indexes(db_connection: Connection) -> None:
    db_connection.execute(text(f"CREATE SCHEMA {MODELS_SCHEMA}"))
    Base.metadata.create_all(
        db_connection.execution_options(schema_translate_map={None: MODELS_SCHEMA})
    )

    from_models = schema_definitions(db_connection, MODELS_SCHEMA)
    from_migrations = schema_definitions(db_connection, "public")

    assert from_models == from_migrations
