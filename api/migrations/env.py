"""Alembic environment: where migrations get their database connection.

In order of preference, migrations run on
1. a connection passed in ``config.attributes["connection"]`` (the test suite does this),
2. ``sqlalchemy.url`` set on the config in code (``-x`` is not used), or
3. ``DATABASE_URL`` from the app's settings, normalized exactly as the app does it
   (so Heroku's ``postgres://`` works in the release phase).

On the last two (the release phase), the one transaction runs with
``db.set_migration_timeouts``. A connection passed in is left as it is.

``target_metadata`` is the models' metadata. Migrations are written by hand;
it is there so ``alembic check`` can confirm the models and migrations agree.
"""

from __future__ import annotations

from logging.config import fileConfig

from alembic import context
from sqlalchemy import Connection, create_engine, pool
from sqlalchemy.engine import URL

from oplan_api.config import get_settings
from oplan_api.db import database_url, normalize_database_url, set_migration_timeouts
from oplan_api.models import Base

config = context.config

if config.config_file_name is not None and config.attributes.get("configure_logger", True):
    fileConfig(config.config_file_name, disable_existing_loggers=False)

target_metadata = Base.metadata


def _url() -> URL:
    configured = config.get_main_option("sqlalchemy.url")
    if configured:
        return normalize_database_url(configured)
    url = database_url(get_settings())
    if url is None:
        raise RuntimeError("DATABASE_URL is not set; Alembic has no database to run on")
    return url


def _configure(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
        compare_server_default=True,
    )


def run_migrations_offline() -> None:
    """Write the SQL to stdout instead of running it (``alembic upgrade head --sql``)."""
    context.configure(
        url=_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run the migrations on a live connection, all in one transaction."""
    connection: Connection | None = config.attributes.get("connection")
    if connection is not None:
        _configure(connection)
        with context.begin_transaction():
            context.run_migrations()
        return

    # The release phase: a lock the migrations can't get within a few seconds
    # fails the release instead of queueing live requests behind it.
    engine = create_engine(_url(), poolclass=pool.NullPool)
    with engine.connect() as conn:
        _configure(conn)
        with context.begin_transaction():
            set_migration_timeouts(conn)
            context.run_migrations()
    engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
