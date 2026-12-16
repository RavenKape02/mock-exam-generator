"""The oplan-load command line."""

from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import Engine, text
from sqlalchemy.engine import URL

from oplan_api.loader.__main__ import (
    EXIT_FAILED,
    EXIT_OK,
    EXIT_USAGE,
    loader_database_url,
    main,
)
from tests import bank_factory
from tests.bank_factory import BOOK, edit_file
from tests.conftest import make_settings


def test_missing_bank_dir_is_a_usage_error(capsys: pytest.CaptureFixture[str]) -> None:
    assert main([], make_settings()) == EXIT_USAGE
    assert "BANK_DIR" in capsys.readouterr().err


def test_bank_dir_that_does_not_exist(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["--bank", str(tmp_path / "nope")], make_settings()) == EXIT_USAGE
    assert "not found" in capsys.readouterr().err


def test_a_bank_that_fails_a_check_writes_nothing(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    bank = bank_factory.write_bank(tmp_path)
    edit_file(bank, "UPCAT/bank/mathematics.json", lambda d: d["questions"][0].update(key="E"))
    # No DATABASE_URL: the checks run before any connection is made.
    assert main(["--bank", str(bank)], make_settings()) == EXIT_FAILED
    err = capsys.readouterr().err
    assert "nothing was written" in err
    assert "c-math-1: key 'E'" in err


def test_a_clean_bank_needs_database_url(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    bank = bank_factory.write_bank(tmp_path)
    assert main([], make_settings(bank_dir=bank)) == EXIT_USAGE
    assert "DATABASE_URL is not set" in capsys.readouterr().err


def test_dry_run_reports_and_rolls_back(
    tmp_path: Path, db_engine: Engine, db_url: URL, capsys: pytest.CaptureFixture[str]
) -> None:
    bank = bank_factory.write_bank(tmp_path)
    settings = make_settings(database_url=db_url.render_as_string(hide_password=False))
    assert main(["--bank", str(bank), "--dry-run"], settings) == EXIT_OK
    out = capsys.readouterr().out
    assert f"{bank_factory.QUESTION_COUNT} new" in out
    assert "Inactive (letter-only options with no figure): 1" in out
    assert "Dry run: rolled back" in out
    with db_engine.connect() as conn:
        assert conn.scalar(text("SELECT count(*) FROM questions WHERE id = 'c-math-1'")) == 0


def test_the_report_groups_inactive_reasons_and_counts_alt_problems(
    tmp_path: Path, db_engine: Engine, db_url: URL, capsys: pytest.CaptureFixture[str]
) -> None:
    bank = bank_factory.write_bank(tmp_path)

    def change(data: dict[str, Any]) -> None:
        first, second = data["questions"][0], data["questions"][1]
        first["flags"] = ["judge: unusable as printed - the shapes are unreadable"]
        second["figure"]["alt"] = "Four shapes, the third is $x^2$"

    edit_file(bank, f"_staging/{BOOK}/abstract-reasoning.json", change)
    settings = make_settings(database_url=db_url.render_as_string(hide_password=False))
    assert main(["--bank", str(bank), "--dry-run"], settings) == EXIT_OK
    out = capsys.readouterr().out
    assert "Inactive (letter-only options with no figure): 1\n  h-ar-3" in out
    assert "Inactive (judged unusable as printed): 1\n  h-ar-1" in out
    # c-math-2's figure is a bare path, so it has no alt text.
    assert "Figures without alt text: 1" in out
    assert "Alt text with markup ($, \\, **, <u>): 1\n  h-ar-2" in out


def test_a_bad_database_url_is_a_usage_error_without_the_url(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    bank = bank_factory.write_bank(tmp_path)
    settings = make_settings(bank_dir=bank, database_url="mysql://u:secretpw@host/db")
    assert main([], settings) == EXIT_USAGE
    err = capsys.readouterr().err
    assert "must be a Postgres URL" in err
    assert "secretpw" not in err


@pytest.mark.parametrize(
    ("url", "ssl"),
    [
        ("postgresql://u:p@127.0.0.1:5434/oplan", False),
        ("postgres://u:p@localhost/oplan", False),
        ("postgres://u:p@db.example.com:5432/app", True),
    ],
)
def test_remote_databases_need_ssl(url: str, ssl: bool) -> None:
    resolved = loader_database_url(make_settings(database_url=url))
    assert resolved.drivername == "postgresql+psycopg"
    assert (resolved.query.get("sslmode") == "require") is ssl
