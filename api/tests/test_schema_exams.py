"""Exams: one in progress per user, and statuses that match their timestamps."""

from datetime import UTC, datetime

import pytest
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSection, User
from tests.factories import make_exam, make_user, seeded_subject

NOW = datetime(2026, 12, 5, 9, 0, tzinfo=UTC)


def test_a_new_exam_is_in_progress_with_an_id(db_session: Session) -> None:
    exam = make_exam(db_session, make_user(db_session))
    db_session.refresh(exam)

    assert exam.id is not None
    assert exam.status == "in_progress"
    assert exam.progress == {}


def test_a_user_has_at_most_one_exam_in_progress(db_session: Session) -> None:
    user = make_user(db_session)
    make_exam(db_session, user)

    with pytest.raises(IntegrityError, match="exams_one_in_progress"):
        make_exam(db_session, user)


def test_finished_exams_do_not_block_a_new_one(db_session: Session) -> None:
    user = make_user(db_session)
    make_exam(db_session, user, status="done", submitted_at=NOW, submit_reason="submit")
    make_exam(db_session, user, status="abandoned", abandoned_at=NOW)

    make_exam(db_session, user)  # no error


def test_two_users_can_each_have_one_in_progress(db_session: Session) -> None:
    make_exam(db_session, make_user(db_session))
    make_exam(db_session, make_user(db_session))  # no error


@pytest.mark.parametrize(
    ("fields", "constraint"),
    [
        ({"status": "done"}, "exams_submitted_at_check"),
        ({"submitted_at": NOW}, "exams_submitted_at_check"),
        ({"status": "abandoned"}, "exams_abandoned_at_check"),
        ({"type": "subject"}, "exams_subject_id_check"),
        ({"per_subject": 15}, "exams_per_subject_check"),
        ({"submit_reason": "gave-up"}, "exams_submit_reason_check"),
        ({"ms_left": -1}, "exams_ms_left_check"),
    ],
)
def test_inconsistent_exams_are_rejected(db_session: Session, fields, constraint) -> None:
    with pytest.raises(IntegrityError, match=constraint):
        make_exam(db_session, make_user(db_session), **fields)


def test_a_subject_exam_names_its_subject(db_session: Session) -> None:
    math = seeded_subject(db_session)

    exam = make_exam(db_session, make_user(db_session), type="subject", subject_id=math.id)

    assert exam.subject_id == math.id


def test_deleting_a_user_deletes_their_exams_and_sections(db_session: Session) -> None:
    user = make_user(db_session)
    exam = make_exam(db_session, user)
    db_session.add(
        ExamSection(
            exam_id=exam.id,
            position=0,
            subject_id=seeded_subject(db_session).id,
            question_count=10,
            minutes=10,
        )
    )
    db_session.flush()

    db_session.execute(delete(User).where(User.clerk_id == user.clerk_id))
    db_session.expunge_all()

    assert db_session.scalars(select(Exam).where(Exam.user_id == user.clerk_id)).all() == []
    assert db_session.scalars(select(ExamSection).where(ExamSection.exam_id == exam.id)).all() == []
