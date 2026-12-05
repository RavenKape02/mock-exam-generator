"""Alembic setup: env.py finds its database the same way the app does."""

import io

import pytest
from alembic import command
from alembic.script import ScriptDirectory
from sqlalchemy import Connection

from tests.conftest import alembic_config, make_settings


def test_revisions_form_one_line() -> None:
    script = ScriptDirectory.from_config(alembic_config())

    assert len(script.get_heads()) <= 1


def test_offline_sql_accepts_a_heroku_style_url() -> None:
    # --sql mode renders the migrations without connecting, so a made-up host is fine.
    buffer = io.StringIO()
    config = alembic_config()
    config.output_buffer = buffer
    config.set_main_option("sqlalchemy.url", "postgres://user:pw@db.example.com/app")

    # SQLAlchemy has no "postgres" dialect, so this only renders if env.py normalized
    # the URL. (The SQL holds no tables until the first migration exists.)
    command.upgrade(config, "head", sql=True)

    assert buffer.getvalue().startswith("BEGIN;")


def test_without_any_url_alembic_says_what_is_missing(monkeypatch: pytest.MonkeyPatch) -> None:
    # env.py imports get_settings each time it runs, so patching the module is enough.
    monkeypatch.setattr("oplan_api.config.get_settings", make_settings)

    with pytest.raises(RuntimeError, match="DATABASE_URL is not set"):
        command.upgrade(alembic_config(), "head", sql=True)


def test_models_and_migrations_agree(db_connection: Connection) -> None:
    command.check(alembic_config(db_connection))
