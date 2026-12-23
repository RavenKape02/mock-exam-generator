"""A key fix re-marks Learn answers and moves the review list (services/learn/regrade.py)."""

from __future__ import annotations

import threading
import uuid
from datetime import date, datetime, timedelta

import pytest
from sqlalchemy import Connection, Engine, delete, select
from sqlalchemy.orm import Session

from oplan_api.models import LearnAnswer, Question, ReviewItem, Topic, User
from oplan_api.services import regrade as regrade_service
from oplan_api.services.admin.question_edit import locked_question
from oplan_api.services.learn.regrade import LearnFlips, apply_learn_regrade
from oplan_api.services.regrade import RegradeResult, regrade_question
from oplan_api.services.timeutil import utc_now
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import (
    committed_bank,
    in_threads,
    make_answer,
    make_review,
    today,
    wait_for_lock_waits,
)
from tests.results_factory import answered_exam


def days_ago(days: int) -> datetime:
    return utc_now() - timedelta(days=days)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session))


@pytest.fixture
def question(db_session: Session, topic: Topic) -> Question:
    """Its printed key, B, is wrong."""
    return make_question(db_session, topic)


def fix_key(session: Session, question: Question, key: str) -> RegradeResult:
    """Correct the key as the admin edit does, then forget what the session had cached."""
    session.flush()
    locked_question(session, question.id)
    question.key = key
    session.flush()
    result = regrade_question(session.connection(), question.id, key, utc_now())
    session.expire_all()
    return result


def listed(session: Session, user: User, question: Question) -> tuple[int, date | None] | None:
    row = session.get(ReviewItem, (user.clerk_id, question.id))
    return None if row is None else (row.stage, row.due_on)


def marks(session: Session, user: User) -> list[bool]:
    return list(
        session.scalars(
            select(LearnAnswer.is_correct)
            .where(LearnAnswer.user_id == user.clerk_id)
            .order_by(LearnAnswer.answered_at)
        )
    )


TOMORROW = (0, today() + timedelta(days=1))


def test_a_key_fix_moves_the_review_list(db_session: Session, question: Question) -> None:
    right_all_along, learned_it, wrong_either_way = (make_user(db_session) for _ in range(3))
    due = today() + timedelta(days=2)
    # Marked wrong for C, in an exam and again in a review.
    answered_exam(db_session, right_all_along, days_ago(9), [(question, "C")])
    make_review(db_session, right_all_along, question, due)
    make_answer(db_session, right_all_along, question, "C", answered_at=days_ago(1))
    # Chose C once, then learned the wrong key.
    answered_exam(db_session, learned_it, days_ago(9), [(question, "C")])
    make_review(db_session, learned_it, question, due, stage=2)
    make_answer(db_session, learned_it, question, "B", answered_at=days_ago(1))
    answered_exam(db_session, wrong_either_way, days_ago(9), [(question, "A")])
    make_review(db_session, wrong_either_way, question, due)

    fix_key(db_session, question, "C")

    assert listed(db_session, right_all_along, question) is None
    assert listed(db_session, learned_it, question) == TOMORROW
    assert listed(db_session, wrong_either_way, question) == (0, due)
    assert marks(db_session, right_all_along) == [True]
    assert marks(db_session, learned_it) == [False]


def test_a_student_who_was_never_wrong_joins_the_list(
    db_session: Session, question: Question
) -> None:
    exam_only, finished = make_user(db_session), make_user(db_session)
    at = days_ago(3)
    answered_exam(db_session, exam_only, at, [(question, "B")])
    make_review(db_session, finished, question, stage=3)
    make_answer(db_session, finished, question, "B")

    fix_key(db_session, question, "C")

    assert listed(db_session, exam_only, question) == TOMORROW
    assert listed(db_session, finished, question) == TOMORROW
    row = db_session.get(ReviewItem, (exam_only.clerk_id, question.id))
    assert row is not None and row.last_answer_at == at


def test_only_the_latest_answer_decides(db_session: Session, question: Question) -> None:
    # Right under the new key long ago, wrong under both since.
    student = make_user(db_session)
    answered_exam(db_session, student, days_ago(9), [(question, "C")])
    make_answer(db_session, student, question, "D", answered_at=days_ago(1))
    make_review(db_session, student, question)
    # A blank, or an answer in an exam still open, is not an answer yet.
    blank = make_user(db_session)
    answered_exam(db_session, blank, days_ago(9), [(question, "C")])
    answered_exam(db_session, blank, days_ago(1), [(question, None)])
    make_review(db_session, blank, question)

    fix_key(db_session, question, "C")

    assert listed(db_session, student, question) == (0, today())
    assert listed(db_session, blank, question) is None


def test_other_questions_are_untouched(
    db_session: Session, topic: Topic, question: Question
) -> None:
    student, other = make_user(db_session), make_question(db_session, topic)
    make_review(db_session, student, other)
    make_answer(db_session, student, other, "C")

    fix_key(db_session, question, "C")

    assert listed(db_session, student, other) == (0, today())
    assert marks(db_session, student) == [False]


def test_a_fix_with_no_exam_answers_still_updates_learn_answers(
    db_session: Session, question: Question
) -> None:
    right, wrong = make_user(db_session), make_user(db_session)
    make_review(db_session, right, question)
    make_answer(db_session, right, question, "C")
    make_answer(db_session, wrong, question, "B")

    result = fix_key(db_session, question, "C")

    assert result == RegradeResult(answers=0, exams=0, score_changes=0)
    assert (marks(db_session, right), marks(db_session, wrong)) == ([True], [False])
    assert listed(db_session, right, question) is None
    assert listed(db_session, wrong, question) == TOMORROW


def test_a_key_put_back_moves_everything_back(db_session: Session, question: Question) -> None:
    student = make_user(db_session)
    make_answer(db_session, student, question, "B")

    fix_key(db_session, question, "C")
    fix_key(db_session, question, "B")

    assert marks(db_session, student) == [True]
    assert listed(db_session, student, question) is None


# --- Races: real connections and commits, cleaned up afterwards -------------


def test_a_key_fix_during_deletion_does_not_deadlock(
    db_engine: Engine, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The deletion holds the user and waits for an exam the key fix holds.

    The key fix then has a review row to add for that user. Waiting for the user
    would be a deadlock.
    """
    exams_held, go_on = threading.Event(), threading.Event()

    def after_the_exams(
        conn: Connection, question_id: str, new_key: str, flips: LearnFlips, now: datetime
    ) -> None:
        exams_held.set()
        assert go_on.wait(10)
        apply_learn_regrade(conn, question_id, new_key, flips, now)

    monkeypatch.setattr(regrade_service, "apply_learn_regrade", after_the_exams)

    with committed_bank(db_engine, "user_regraderace1", 1) as bank:
        [question_id] = bank.question_ids
        with Session(db_engine) as session:
            student = session.get_one(User, bank.user_id)
            question = session.get_one(Question, question_id)
            answered_exam(session, student, days_ago(2), [(question, "B")])
            make_answer(session, student, question, "B", id=uuid.uuid4())
            session.commit()

        def key_fix() -> RegradeResult:
            with Session(db_engine) as session:
                question = locked_question(session, question_id)
                assert question is not None
                question.key = "C"
                session.flush()
                result = regrade_question(session.connection(), question_id, "C", utc_now())
                session.commit()
                return result

        def deletion() -> None:
            with Session(db_engine) as session:
                session.get(User, bank.user_id, with_for_update=True)
                assert exams_held.wait(10)
                session.execute(delete(User).where(User.clerk_id == bank.user_id))
                session.commit()

        finish = in_threads(deletion, key_fix)
        assert exams_held.wait(10)
        wait_for_lock_waits(db_engine)  # the deletion's cascade waits for the exam
        go_on.set()
        deleted, fixed = finish()

        assert deleted is None
        assert fixed == RegradeResult(answers=1, exams=1, score_changes=1)
        with Session(db_engine) as session:
            assert session.get(User, bank.user_id) is None
            assert (
                session.scalars(select(ReviewItem).where(ReviewItem.user_id == bank.user_id)).all()
                == []
            )
