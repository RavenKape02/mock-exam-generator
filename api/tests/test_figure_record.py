"""Recording uploaded figures in the database, and the loader keeping them."""

from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import Connection, text
from sqlalchemy.exc import OperationalError

from oplan_api.loader.figure_upload import FigureDone, mark_uploaded, record_each, upload_figures
from oplan_api.loader.images import FigureError, ResizedImage
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.pipeline import PreparedBank, prepare_bank, write_bank
from tests import bank_factory
from tests.bank_factory import BOOK, write_image
from tests.figure_fakes import BASE, FakeUploader

SHARED_FIGURE = f"_staging/{BOOK}/figures/h-ar-shared.webp"
IMAGE = ResizedImage(data=b"made-up", width=1, height=1, sha256="0" * 64)


@pytest.fixture
def bank(tmp_path: Path) -> Path:
    return bank_factory.write_bank(tmp_path)


def prepared(bank: Path) -> PreparedBank:
    return prepare_bank(bank, load_manifest(bank))


def figure(conn: Connection, figure_id: str) -> Any:
    return conn.execute(text("SELECT * FROM figures WHERE id = :id"), {"id": figure_id}).one()


def upload_all(conn: Connection, prepared_bank: PreparedBank) -> dict[str, FigureDone]:
    done: dict[str, FigureDone] = {}

    def record(item: FigureDone) -> None:
        done[item.id] = item
        mark_uploaded(conn, item)

    report = upload_figures(
        prepared_bank.figures.values(), base_url=BASE, uploader=FakeUploader(), record=record
    )
    assert report.ok
    return done


def test_uploaded_figure_row_describes_the_new_bytes(db_connection: Connection, bank: Path) -> None:
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    before = figure(db_connection, "h-ar-shared")
    done = upload_all(db_connection, prepared_bank)["h-ar-shared"]
    after = figure(db_connection, "h-ar-shared")
    assert (
        after.r2_key == done.key == f"high_school/{BOOK}/h-ar-shared-{done.image.sha256[:8]}.webp"
    )
    assert after.sha256 == done.image.sha256
    assert after.source_sha256 == before.source_sha256  # still the original file's hash
    assert (after.width, after.height, after.bytes) == (
        done.image.width,
        done.image.height,
        done.image.nbytes,
    )
    assert after.content_type == "image/webp"
    assert after.uploaded_at is not None


def test_uploaded_at_keeps_its_first_value(db_connection: Connection, bank: Path) -> None:
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    done = upload_all(db_connection, prepared_bank)["c-math-2"]
    first = datetime(2026, 1, 2, tzinfo=UTC)
    db_connection.execute(
        text("UPDATE figures SET uploaded_at = :t WHERE id = 'c-math-2'"), {"t": first}
    )
    mark_uploaded(db_connection, done)
    assert figure(db_connection, "c-math-2").uploaded_at == first


def test_reloading_the_bank_keeps_the_uploaded_object(
    db_connection: Connection, bank: Path
) -> None:
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    upload_all(db_connection, prepared_bank)
    uploaded = figure(db_connection, "h-ar-shared")
    write_bank(db_connection, prepared(bank))
    assert figure(db_connection, "h-ar-shared") == uploaded


def test_a_changed_original_needs_a_new_upload(db_connection: Connection, bank: Path) -> None:
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    old = upload_all(db_connection, prepared_bank)["h-ar-shared"]
    write_image(bank / SHARED_FIGURE, (48, 30), color="black")
    write_bank(db_connection, prepared(bank))
    assert figure(db_connection, "h-ar-shared").uploaded_at is None  # the loader reset it
    new = upload_all(db_connection, prepared(bank))["h-ar-shared"]
    assert new.key != old.key
    assert figure(db_connection, "h-ar-shared").r2_key == new.key


class BrokenEngine:
    """An engine whose every transaction fails, as if the database went away."""

    def begin(self) -> Any:
        raise OperationalError("BEGIN", {}, Exception("server closed the connection"))


def test_record_each_reports_a_database_error_as_a_figure_error() -> None:
    item = FigureDone("made-up-figure", "college/upcat/made-up-figure-0123abcd.webp", IMAGE, True)
    with pytest.raises(FigureError, match="bank load was kept"):
        record_each(BrokenEngine())(item)  # type: ignore[arg-type]


def widen(bank: Path) -> None:
    """Make the shared figure wide enough for both phone copies."""
    write_image(bank / SHARED_FIGURE, (2000, 1000))


def test_the_row_lists_the_copies_in_r2(db_connection: Connection, bank: Path) -> None:
    widen(bank)
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    assert figure(db_connection, "h-ar-shared").variant_widths == []
    upload_all(db_connection, prepared_bank)
    assert figure(db_connection, "h-ar-shared").variant_widths == [480, 960]
    assert figure(db_connection, "c-math-2").variant_widths == []  # narrow: no copies


def test_reloading_the_bank_keeps_the_copies(db_connection: Connection, bank: Path) -> None:
    widen(bank)
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    upload_all(db_connection, prepared_bank)
    write_bank(db_connection, prepared(bank))
    assert figure(db_connection, "h-ar-shared").variant_widths == [480, 960]


def test_a_changed_original_drops_the_copies(db_connection: Connection, bank: Path) -> None:
    widen(bank)
    prepared_bank = prepared(bank)
    write_bank(db_connection, prepared_bank)
    upload_all(db_connection, prepared_bank)
    write_image(bank / SHARED_FIGURE, (2000, 1000), color="black")
    write_bank(db_connection, prepared(bank))
    row = figure(db_connection, "h-ar-shared")
    assert row.variant_widths == []
    assert row.uploaded_at is None
