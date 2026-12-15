"""The loader end to end on the made-up bank: every quirk, re-runs, edits and retiring."""

from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import Connection, text

from oplan_api.loader.errors import BankValidationError
from oplan_api.loader.inactive import LETTER_ONLY_REASON
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.pipeline import LoadResult, prepare_bank, write_bank
from oplan_api.loader.reading import read_bank
from oplan_api.loader.report import format_report
from oplan_api.loader.retire import MISSING_REASON
from oplan_api.loader.upsert_questions import parents_first
from tests import bank_factory
from tests.bank_factory import BOOK, edit_file, write_image

MATH = "UPCAT/bank/mathematics.json"
ABSTRACT = f"_staging/{BOOK}/abstract-reasoning.json"
SHARED_FIGURE = f"_staging/{BOOK}/figures/h-ar-shared.webp"


def load(conn: Connection, bank: Path, *, only: str | None = None, **kwargs: Any) -> LoadResult:
    return write_bank(conn, prepare_bank(bank, load_manifest(bank).only(only)), **kwargs)


def row(conn: Connection, sql: str, **params: Any) -> Any:
    return conn.execute(text(sql), params).one()


def question(conn: Connection, qid: str) -> Any:
    return row(conn, "SELECT * FROM questions WHERE id = :id", id=qid)


@pytest.fixture
def bank(tmp_path: Path) -> Path:
    return bank_factory.write_bank(tmp_path)


def test_parents_come_before_their_children(bank: Path) -> None:
    files = read_bank(load_manifest(bank), bank)
    order = [q.id for _, q in parents_first(files)]
    assert order.index("c-rc-1") < order.index("c-rc-2") < order.index("c-rc-3")
    assert sorted(order) == sorted(q.id for f in files for q in f.questions)


def test_first_load_writes_everything(db_connection: Connection, bank: Path) -> None:
    result = load(db_connection, bank)
    written = {name: counts.inserted for name, counts in result.counts.items()}
    assert written == {
        "topics": 8,
        "sources": 2,
        "sections": 4,
        "passages": 2,
        "figures": 2,
        "questions": bank_factory.QUESTION_COUNT,
    }
    totals = {(r.level, r.subject, r.topic): (r.active, r.total) for r in result.totals}
    assert totals[("high_school", "abstract", "figure-series")] == (2, 3)
    assert totals[("college", "reading", "details")] == (3, 3)
    assert sum(r.total for r in result.totals) == bank_factory.QUESTION_COUNT


def test_college_quirks_in_the_database(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    lp = question(db_connection, "c-lp-1")
    assert lp.stem == "Which underlined word is wrong? She <u>go</u> to <u>school</u>."
    assert lp.status == "active"  # letter options point at the <u> parts
    math = question(db_connection, "c-math-1")
    assert (math.key_source, math.flags, math.section_id, math.source_id is not None) == (
        "printed",
        [],
        None,
        True,
    )
    assert math.options == [
        {"label": "A", "text": "4"},
        {"label": "B", "text": "5"},
        {"label": "C", "text": "6"},
        {"label": "D", "text": "7"},
    ]
    assert question(db_connection, "c-rc-3").depends_on == "c-rc-2"
    passage = row(db_connection, "SELECT * FROM passages WHERE id = 'c-rc-p1'")
    assert (passage.language, passage.title) == (None, None)


def test_high_school_quirks_in_the_database(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    five = question(db_connection, "h-sci-1")
    assert (len(five.options), five.key, five.key_source, five.flags) == (
        5,
        "E",
        "fixed",
        ["key fixed by hand"],
    )
    assert len(question(db_connection, "h-sci-2").options) == 2  # True/False
    broken = question(db_connection, "h-ar-3")
    assert (broken.status, broken.inactive_reason) == ("inactive", LETTER_ONLY_REASON)
    sections = {
        code: directions
        for code, directions in db_connection.execute(text("SELECT code, directions FROM sections"))
    }
    assert sections["sci"] == "Choose the best answer."
    assert sections["sci-extra"] is None
    english = row(db_connection, "SELECT * FROM passages WHERE id = 'h-en-p1'")
    assert (english.language, english.title) == ("en", "Kites")
    # reading-comprehension is a college subject and a high-school English topic.
    topic = row(
        db_connection,
        "SELECT t.slug FROM questions q JOIN topics t ON t.id = q.topic_id WHERE q.id = 'h-en-1'",
    )
    assert topic.slug == "reading-comprehension"


def test_shared_figure_row_and_alt_override(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    figure = row(db_connection, "SELECT * FROM figures WHERE id = 'h-ar-shared'")
    assert figure.alt == "Four shapes in a row, growing"
    assert (figure.width, figure.height, figure.content_type) == (40, 25, "image/webp")
    assert figure.original_path == SHARED_FIGURE
    assert figure.r2_key == f"high_school/{BOOK}/h-ar-shared-{figure.sha256[:8]}.webp"
    assert figure.uploaded_at is None
    assert question(db_connection, "h-ar-1").figure_alt == "Four shapes"
    assert question(db_connection, "h-ar-2").figure_alt is None
    assert question(db_connection, "c-math-2").figure_id == "c-math-2"


def test_a_second_run_changes_nothing(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    before = question(db_connection, "c-math-1").updated_at
    again = load(db_connection, bank)
    assert all(c.inserted == c.updated == 0 for c in again.counts.values()), again.counts
    assert again.counts["questions"].unchanged == bank_factory.QUESTION_COUNT
    assert (again.retired, again.deactivated_topics) == ([], 0)
    assert question(db_connection, "c-math-1").updated_at == before


def test_a_changed_question_is_updated(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    edit_file(bank, MATH, lambda d: d["questions"][0].update(explanation="New words."))
    result = load(db_connection, bank)
    assert (result.counts["questions"].updated, result.counts["questions"].unchanged) == (
        1,
        bank_factory.QUESTION_COUNT - 1,
    )
    assert question(db_connection, "c-math-1").explanation == "New words."


def mark_edited(conn: Connection, qid: str, stem: str) -> None:
    conn.execute(
        text("UPDATE questions SET stem = :stem, edited_at = now() WHERE id = :id"),
        {"stem": stem, "id": qid},
    )


def test_admin_edits_are_kept(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    mark_edited(db_connection, "c-math-1", "Edited by an admin")

    def change(data: dict[str, Any]) -> None:
        data["questions"][0].update(stem="Bank wording", key="C")
        data["questions"][0]["options"][2]["text"] = "5"

    edit_file(bank, MATH, change)
    result = load(db_connection, bank)
    assert (result.kept_edited, result.explanation_filled) == (["c-math-1"], [])
    kept = question(db_connection, "c-math-1")
    assert (kept.stem, kept.key, kept.edited_at is not None) == ("Edited by an admin", "B", True)


def test_reload_fills_a_missing_explanation_on_an_edited_question(
    db_connection: Connection, bank: Path
) -> None:
    load(db_connection, bank)
    mark_edited(db_connection, "c-math-3", "Edited by an admin")
    edit_file(bank, MATH, lambda d: d["questions"][2].update(explanation="Nine, from the bank."))

    prepared = prepare_bank(bank, load_manifest(bank))
    result = write_bank(db_connection, prepared)

    assert (result.kept_edited, result.explanation_filled) == (["c-math-3"], ["c-math-3"])
    kept = question(db_connection, "c-math-3")
    assert (kept.stem, kept.explanation) == ("Edited by an admin", "Nine, from the bank.")
    # The report says the explanation was written, not only that the edit was kept.
    report = format_report(prepared, result, dry_run=False)
    assert "Edited questions given the bank's explanation: 1\n  c-math-3" in report


def test_reload_keeps_an_admin_written_explanation(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    db_connection.execute(
        text(
            "UPDATE questions SET explanation = 'Written by an admin.', edited_at = now()"
            " WHERE id = 'c-math-1'"
        )
    )
    edit_file(bank, MATH, lambda d: d["questions"][0].update(explanation="Bank words."))

    result = load(db_connection, bank)

    assert question(db_connection, "c-math-1").explanation == "Written by an admin."
    assert (result.kept_edited, result.explanation_filled) == (["c-math-1"], [])


def test_the_bank_owns_the_language_even_on_an_edited_question(
    db_connection: Connection, bank: Path
) -> None:
    load(db_connection, bank)
    assert question(db_connection, "c-math-1").language == "en"
    mark_edited(db_connection, "c-math-1", "Edited by an admin")
    edit_file(bank, MATH, lambda d: d["questions"][0].update(language="fil"))

    load(db_connection, bank)

    kept = question(db_connection, "c-math-1")
    assert (kept.stem, kept.language) == ("Edited by an admin", "fil")


def test_an_admin_fixed_key_stays_fixed(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    db_connection.execute(
        text(
            "UPDATE questions SET key = 'C', key_source = 'fixed', edited_at = now()"
            " WHERE id = 'c-math-1'"
        )
    )

    load(db_connection, bank)

    kept = question(db_connection, "c-math-1")
    assert (kept.key, kept.key_source) == ("C", "fixed")


def test_force_edited_overwrites_admin_edits(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    mark_edited(db_connection, "c-math-1", "Edited by an admin")
    result = load(db_connection, bank, force_edited=True)
    assert result.overwritten_edited == ["c-math-1"]
    forced = question(db_connection, "c-math-1")
    assert (forced.stem, forced.edited_at) == ("What is 2 + 3?", None)


def test_removed_questions_stay_removed(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    db_connection.execute(
        text("UPDATE questions SET status = 'removed', removed_at = :now WHERE id = 'c-math-1'"),
        {"now": datetime.now(UTC)},
    )
    load(db_connection, bank)
    assert question(db_connection, "c-math-1").status == "removed"


def test_questions_missing_from_the_bank_are_retired(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    edit_file(bank, MATH, lambda d: d["questions"].pop(0))
    result = load(db_connection, bank)
    assert result.retired == ["c-math-1"]
    gone = question(db_connection, "c-math-1")
    assert (gone.status, gone.inactive_reason) == ("inactive", MISSING_REASON)
    # Retiring twice is a no-op; putting the question back makes it active again.
    assert load(db_connection, bank).retired == []
    bank_factory.write_bank(bank)
    load(db_connection, bank)
    back = question(db_connection, "c-math-1")
    assert (back.status, back.inactive_reason) == ("active", None)


def test_loading_one_level_never_retires_the_other(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    result = load(db_connection, bank, only="college")
    assert result.retired == []
    assert {r.level for r in result.totals} == {"college"}
    assert question(db_connection, "h-sci-1").status == "active"


def test_topics_no_longer_listed_are_deactivated(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)

    def drop_geometry(data: dict[str, Any]) -> None:
        data["topics"] = [t for t in data["topics"] if t["slug"] != "geometry"]
        data["questions"] = [q for q in data["questions"] if q["topic"] != "geometry"]

    edit_file(bank, MATH, drop_geometry)
    result = load(db_connection, bank)
    assert result.deactivated_topics == 1
    assert row(db_connection, "SELECT is_active FROM topics WHERE slug = 'geometry'").is_active is (
        False
    )


def test_uploaded_figure_columns_survive_a_reload(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    db_connection.execute(
        text(
            "UPDATE figures SET r2_key = 'resized-key', sha256 = :sha, uploaded_at = now() "
            "WHERE id = 'h-ar-shared'"
        ),
        {"sha": "a" * 64},
    )
    result = load(db_connection, bank)
    assert result.counts["figures"].updated == 0
    kept = row(db_connection, "SELECT * FROM figures WHERE id = 'h-ar-shared'")
    assert (kept.r2_key, kept.uploaded_at is not None) == ("resized-key", True)


def test_a_changed_figure_file_resets_its_upload(db_connection: Connection, bank: Path) -> None:
    load(db_connection, bank)
    db_connection.execute(
        text(
            "UPDATE figures SET r2_key = 'resized-key', uploaded_at = now() "
            "WHERE id = 'h-ar-shared'"
        )
    )
    write_image(bank / SHARED_FIGURE, (50, 30), "black")
    result = load(db_connection, bank)
    assert result.counts["figures"].updated == 1
    reset = row(db_connection, "SELECT * FROM figures WHERE id = 'h-ar-shared'")
    assert (reset.width, reset.height, reset.uploaded_at) == (50, 30, None)
    assert reset.r2_key.startswith(f"high_school/{BOOK}/h-ar-shared-")


def test_a_subject_the_catalog_does_not_have(db_connection: Connection, bank: Path) -> None:
    edit_file(bank, MATH, lambda d: d.update(subject="history"))
    with pytest.raises(BankValidationError) as caught:
        load(db_connection, bank)
    assert "no college subject 'history'" in caught.value.problems[0]
