"""A bank reload that changes a key re-grades past answers (loader + services/regrade.py)."""

import uuid
from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import Connection, select, text
from sqlalchemy.orm import Session

from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.pipeline import LoadResult, prepare_bank, write_bank
from oplan_api.loader.report import format_report
from oplan_api.models import Answer, Exam, ExamSubjectScore, Question, Subject
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.regrade import RegradeResult
from oplan_api.services.submit import submit_exam
from tests import bank_factory
from tests.bank_factory import edit_file
from tests.factories import add_item, add_section, make_exam, make_user

MATH = "UPCAT/bank/mathematics.json"
ANSWERED = "c-math-1"  # key B in the made-up bank


def load(conn: Connection, bank: Path, **kwargs: Any) -> LoadResult:
    return write_bank(conn, prepare_bank(bank, load_manifest(bank)), **kwargs)


def set_key(bank: Path, index: int, key: str) -> None:
    edit_file(bank, MATH, lambda d: d["questions"][index].update(key=key))


@pytest.fixture
def bank(tmp_path: Path) -> Path:
    return bank_factory.write_bank(tmp_path)


@pytest.fixture
def exam_id(db_connection: Connection, db_session: Session, bank: Path) -> uuid.UUID:
    """The bank loaded, and one submitted exam whose only answer (B) to c-math-1 is right."""
    load(db_connection, bank)
    question = db_session.get(Question, ANSWERED)
    assert question is not None
    subject = db_session.get(Subject, question.subject_id)
    assert subject is not None
    exam = make_exam(db_session, make_user(db_session), question_count=1)
    add_section(db_session, exam, subject)
    add_item(db_session, exam, question, 0)
    submit_exam(db_session, exam, SubmitExam(answers={ANSWERED: "B"}, reason="submit"))
    db_session.flush()
    return exam.id


def graded(session: Session, exam_id: uuid.UUID) -> tuple[str, str, bool, str | None]:
    session.expire_all()
    row = session.get(Answer, (exam_id, 0))
    assert row is not None
    return row.chosen or "", row.key, row.is_correct, row.original_key


def score(session: Session, exam_id: uuid.UUID) -> int:
    return session.scalars(
        select(ExamSubjectScore.correct).where(ExamSubjectScore.exam_id == exam_id)
    ).one()


def mark_edited(conn: Connection, qid: str) -> None:
    conn.execute(
        text("UPDATE questions SET stem = 'Edited by an admin', edited_at = now() WHERE id = :id"),
        {"id": qid},
    )


def test_an_unedited_key_change_regrades(
    db_connection: Connection, db_session: Session, bank: Path, exam_id: uuid.UUID
) -> None:
    assert graded(db_session, exam_id) == ("B", "B", True, None)
    set_key(bank, 0, "C")
    set_key(bank, 2, "A")  # c-math-3 changes too, but nobody answered it

    prepared = prepare_bank(bank, load_manifest(bank))
    result = write_bank(db_connection, prepared)

    assert result.regraded == {ANSWERED: RegradeResult(answers=1, exams=1, score_changes=1)}
    assert graded(db_session, exam_id) == ("B", "C", False, "B")
    assert score(db_session, exam_id) == 0
    exam = db_session.get(Exam, exam_id)
    assert exam is not None and exam.regraded_at is not None
    report = format_report(prepared, result, dry_run=False)
    assert "Keys changed, past answers re-graded: 1\n  c-math-1\n" in report
    assert "  1 answers re-graded, 1 changed between right and wrong" in report


def test_a_reload_with_the_same_keys_regrades_nothing(
    db_connection: Connection, db_session: Session, bank: Path, exam_id: uuid.UUID
) -> None:
    set_key(bank, 0, "C")
    load(db_connection, bank)

    result = load(db_connection, bank)

    assert result.regraded == {}
    assert graded(db_session, exam_id) == ("B", "C", False, "B")


def test_a_key_put_back_clears_the_regrade(
    db_connection: Connection, db_session: Session, bank: Path, exam_id: uuid.UUID
) -> None:
    set_key(bank, 0, "C")
    load(db_connection, bank)
    set_key(bank, 0, "B")

    result = load(db_connection, bank)

    assert result.regraded == {ANSWERED: RegradeResult(answers=1, exams=1, score_changes=1)}
    assert graded(db_session, exam_id) == ("B", "B", True, None)
    assert score(db_session, exam_id) == 1


def test_an_edited_key_change_does_not_regrade(
    db_connection: Connection, db_session: Session, bank: Path, exam_id: uuid.UUID
) -> None:
    mark_edited(db_connection, ANSWERED)
    set_key(bank, 0, "C")

    prepared = prepare_bank(bank, load_manifest(bank))
    result = write_bank(db_connection, prepared)

    assert result.regraded == {}
    key = db_connection.scalar(text("SELECT key FROM questions WHERE id = :id"), {"id": ANSWERED})
    assert key == "B"  # the admin's key stays
    assert graded(db_session, exam_id) == ("B", "B", True, None)
    assert "Keys changed" not in format_report(prepared, result, dry_run=False)


def test_force_edited_regrades_an_edited_key(
    db_connection: Connection, db_session: Session, bank: Path, exam_id: uuid.UUID
) -> None:
    mark_edited(db_connection, ANSWERED)
    set_key(bank, 0, "C")

    result = load(db_connection, bank, force_edited=True)

    assert result.overwritten_edited == [ANSWERED]
    assert result.regraded == {ANSWERED: RegradeResult(answers=1, exams=1, score_changes=1)}
    assert graded(db_session, exam_id) == ("B", "C", False, "B")
