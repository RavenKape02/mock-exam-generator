"""``oplan-load --upload-figures`` (no network, no real wrangler)."""

from pathlib import Path

import httpx
import pytest
from sqlalchemy import Engine, text
from sqlalchemy.engine import URL

from oplan_api.loader import __main__ as cli
from oplan_api.loader.__main__ import EXIT_FAILED, EXIT_OK, main
from tests import bank_factory
from tests.conftest import make_settings


def test_missing_wrangler_fails_before_anything_is_written(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr("oplan_api.loader.wrangler.shutil.which", lambda _name: None)
    bank = bank_factory.write_bank(tmp_path)
    # No DATABASE_URL: the wrangler check comes before any connection is made.
    assert main(["--bank", str(bank), "--upload-figures"], make_settings()) == EXIT_FAILED
    assert "WRANGLER_BIN" in capsys.readouterr().err


def test_dry_run_checks_r2_but_uploads_and_writes_nothing(
    tmp_path: Path,
    db_engine: Engine,
    db_url: URL,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    heads: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        heads.append(str(request.url))
        return httpx.Response(404)

    monkeypatch.setattr(
        cli, "public_check_client", lambda: httpx.Client(transport=httpx.MockTransport(handler))
    )
    monkeypatch.setattr("oplan_api.loader.wrangler.shutil.which", lambda _name: None)
    bank = bank_factory.write_bank(tmp_path)
    settings = make_settings(
        database_url=db_url.render_as_string(hide_password=False),
        figures_base_url="https://figures.example.test",
    )
    assert main(["--bank", str(bank), "--dry-run", "--upload-figures"], settings) == EXIT_OK
    out = capsys.readouterr().out
    assert "would upload: 2" in out  # the two referenced figures; unused.webp is skipped
    assert sorted(h.rsplit("/", 1)[0] for h in heads) == [
        "https://figures.example.test/college/upcat",
        f"https://figures.example.test/high_school/{bank_factory.BOOK}",
    ]
    with db_engine.connect() as conn:
        assert conn.scalar(text("SELECT count(*) FROM figures")) == 0
