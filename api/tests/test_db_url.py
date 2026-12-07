"""DATABASE_URL normalizing: Heroku's postgres:// form, the driver and sslmode."""

import pytest

from oplan_api.db import DRIVER, database_url, normalize_database_url
from tests.conftest import make_settings

# Made-up credentials; nothing here is a real database.
PASSWORD = "not-a-real-password"


@pytest.mark.parametrize(
    "raw",
    [
        f"postgres://user:{PASSWORD}@db.example.com:5432/app",
        f"postgresql://user:{PASSWORD}@db.example.com:5432/app",
        f"postgresql+psycopg://user:{PASSWORD}@db.example.com:5432/app",
    ],
)
def test_every_postgres_scheme_becomes_psycopg(raw: str) -> None:
    url = normalize_database_url(raw)

    assert url.drivername == DRIVER
    assert url.username == "user"
    assert url.password == PASSWORD
    assert url.host == "db.example.com"
    assert url.port == 5432
    assert url.database == "app"
    assert "sslmode" not in url.query


def test_sslmode_is_added_only_when_required() -> None:
    raw = "postgres://user:pw@db.example.com/app"

    assert normalize_database_url(raw, require_ssl=True).query["sslmode"] == "require"
    assert "sslmode" not in normalize_database_url(raw, require_ssl=False).query


def test_an_existing_sslmode_is_kept() -> None:
    url = normalize_database_url(
        "postgres://user:pw@db.example.com/app?sslmode=verify-full", require_ssl=True
    )

    assert url.query["sslmode"] == "verify-full"


def test_other_query_options_survive() -> None:
    url = normalize_database_url(
        "postgres://user:pw@db.example.com/app?application_name=oplan", require_ssl=True
    )

    assert url.query == {"application_name": "oplan", "sslmode": "require"}


def test_a_non_postgres_url_is_rejected_without_the_password() -> None:
    with pytest.raises(ValueError, match="must be a Postgres URL") as caught:
        normalize_database_url(f"mysql://user:{PASSWORD}@db.example.com/app")

    assert PASSWORD not in str(caught.value)


def test_an_unreadable_url_is_rejected_without_repeating_it() -> None:
    raw = f"not a url {PASSWORD}"

    with pytest.raises(ValueError, match="not a valid database URL") as caught:
        normalize_database_url(raw)

    assert PASSWORD not in str(caught.value)
    assert caught.value.__cause__ is None


def test_database_url_is_none_when_unset() -> None:
    assert database_url(make_settings()) is None


def test_production_requires_ssl() -> None:
    raw = "postgres://user:pw@db.example.com/app"

    prod = database_url(make_settings(app_env="production", database_url=raw))
    dev = database_url(make_settings(app_env="development", database_url=raw))

    assert prod is not None
    assert prod.query["sslmode"] == "require"
    assert dev is not None
    assert "sslmode" not in dev.query
