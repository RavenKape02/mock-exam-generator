"""Submits and practice checks racing each other or a key fix (real commits, cleaned up).

Two submits of the same exam at the same moment grade it once, and a key fix
that lands during a submit or a practice Check is never lost.
"""

import threading
import uuid
from collections.abc import Iterator
from dataclasses import dataclass

import pytest
from sqlalchemy import Engine, delete, func, select, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from oplan_api.loader.upsert_questions import _stored
from oplan_api.models import (
    Answer,
    AuditLog,
    Exam,
    ExamSubjectScore,
    ExamTopicResult,
    Question,
    SeenQuestion,
    Topic,
    User,
)
from oplan_api.schemas.admin.questions import QuestionEdit
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.admin.question_edit import edit_question, locked_question
from oplan_api.services.check import check_item
from oplan_api.services.exam_access import owned_exam
from oplan_api.services.submit import submit_exam
from oplan_api.services.timeutil import utc_now
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_question,
    make_topic,
    seeded_subject,
)

USER = "user_racesubmit1"


@pytest.fixture
def committed_exam(db_engine: Engine) -> Iterator[uuid.UUID]:
    """A one-section exam of three made-up questions, committed for real."""
    with Session(db_engine) as session:
        session.execute(delete(User).where(User.clerk_id == USER))
        user = User(clerk_id=USER)
        session.add(user)
        topic = make_topic(session, seeded_subject(session))
        questions = [make_question(session, topic) for _ in range(3)]
        exam = make_exam(session, user, question_count=3)
        add_section(session, exam, seeded_subject(session))
        for position, question in enumerate(questions):
            add_item(session, exam, question, position)
        exam_id, topic_id = exam.id, topic.id
        question_ids = [q.id for q in questions]
        session.commit()
    try:
        yield exam_id
    finally:
        with db_engine.begin() as conn:
            conn.execute(delete(User).where(User.clerk_id == USER))  # cascades exams and seen rows
            conn.execute(delete(Question).where(Question.id.in_(question_ids)))
            conn.execute(delete(Topic).where(Topic.id == topic_id))


def test_two_racing_submits_grade_the_exam_once(
    db_engine: Engine, committed_exam: uuid.UUID
) -> None:
    barrier = threading.Barrier(2)
    results: list[bool | None] = [None, None]
    errors: list[BaseException] = []
    submission = SubmitExam(answers={}, reason="submit")

    def run(index: int) -> None:
        try:
            with Session(db_engine) as session:
                barrier.wait(timeout=10)
                exam = owned_exam(session, USER, str(committed_exam), lock=True)
                results[index] = submit_exam(session, exam, submission)
                session.commit()
        except BaseException as exc:  # surfaced in the main thread
            errors.append(exc)

    threads = [threading.Thread(target=run, args=(i,)) for i in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join(timeout=30)

    assert not errors, errors
    assert sorted(results) == [False, True]
    with Session(db_engine) as session:
        answers = session.scalar(
            select(func.count()).select_from(Answer).where(Answer.exam_id == committed_exam)
        )
        times = session.scalars(select(SeenQuestion.times_seen).where(SeenQuestion.user_id == USER))
        assert answers == 3
        assert list(times) == [1, 1, 1]


FIXER = "user_racekeyfix1"
ADMIN = "user_racekeyadmin1"


@dataclass(frozen=True)
class KeyRace:
    exam_id: uuid.UUID
    question_ids: list[str]
    topic_slug: str


def _key_race(db_engine: Engine, **exam_fields: object) -> Iterator[KeyRace]:
    with Session(db_engine) as session:
        session.execute(delete(User).where(User.clerk_id == FIXER))
        user = User(clerk_id=FIXER)
        session.add(user)
        subject = seeded_subject(session)
        topic = make_topic(session, subject)
        questions = [make_question(session, topic) for _ in range(3)]
        exam = make_exam(session, user, question_count=3, **exam_fields)
        add_section(session, exam, subject)
        for position, question in enumerate(questions):
            add_item(session, exam, question, position)
        race = KeyRace(exam.id, [q.id for q in questions], topic.slug)
        topic_id = topic.id
        session.commit()
    try:
        yield race
    finally:
        with db_engine.begin() as conn:
            conn.execute(delete(User).where(User.clerk_id == FIXER))
            conn.execute(delete(AuditLog).where(AuditLog.target_id.in_(race.question_ids)))
            conn.execute(delete(Question).where(Question.id.in_(race.question_ids)))
            conn.execute(delete(Topic).where(Topic.id == topic_id))


@pytest.fixture
def key_race(db_engine: Engine) -> Iterator[KeyRace]:
    """A committed three-question mock in progress; every key is B."""
    yield from _key_race(db_engine)


@pytest.fixture
def practice_race(db_engine: Engine) -> Iterator[KeyRace]:
    """The same three questions as a practice session in progress; every key is B."""
    yield from _key_race(db_engine, mode="practice", source="fresh", timed=False)


def _limited(session: Session) -> Session:
    """A session that gives up on a lock after 15 s, so a wrong lock order fails, not hangs."""
    session.execute(text("SET LOCAL lock_timeout = '15s'"))
    return session


def _fix_key(session: Session, race: KeyRace) -> None:
    question = locked_question(session, race.question_ids[0])
    assert question is not None
    edit = QuestionEdit.model_validate(
        {
            "topic": race.topic_slug,
            "stem": question.stem,
            "options": question.options,
            "key": "A",
            "explanation": question.explanation,
        }
    )
    assert edit_question(session, question, edit, ADMIN)


def _submit(session: Session, race: KeyRace) -> None:
    exam = owned_exam(session, FIXER, str(race.exam_id), lock=True)
    first, second, third = race.question_ids
    answers: dict[str, str | None] = {first: "A", second: "B", third: "C"}
    assert submit_exam(session, exam, SubmitExam(answers=answers, reason="submit"))


@pytest.mark.parametrize("first", ["fix", "submit"])
def test_a_key_fix_during_a_submit_is_never_lost(
    db_engine: Engine, key_race: KeyRace, first: str
) -> None:
    """Whichever takes the question first, the other waits and then sees its work."""
    errors: list[BaseException] = []
    holder, waiter = (_fix_key, _submit) if first == "fix" else (_submit, _fix_key)

    def run_waiter() -> None:
        try:
            with Session(db_engine) as session:
                waiter(_limited(session), key_race)
                session.commit()
        except BaseException as exc:  # surfaced in the main thread
            errors.append(exc)

    with Session(db_engine) as session:
        holder(_limited(session), key_race)
        thread = threading.Thread(target=run_waiter)
        thread.start()
        thread.join(timeout=1)
        assert thread.is_alive(), errors or "the second transaction did not wait"
        session.commit()
    thread.join(timeout=30)

    assert not errors, errors
    with Session(db_engine) as session:
        keys = {
            question_id: key
            for question_id, key in session.execute(
                select(Question.id, Question.key).where(Question.id.in_(key_race.question_ids))
            )
        }
        answers = session.scalars(
            select(Answer).where(Answer.exam_id == key_race.exam_id).order_by(Answer.position)
        ).all()
        assert [(a.key, a.is_correct) for a in answers] == [("A", True), ("B", True), ("B", False)]
        assert all(a.key == keys[a.question_id] for a in answers)
        right = sum(a.is_correct for a in answers)
        scores = session.scalars(
            select(ExamSubjectScore.correct).where(ExamSubjectScore.exam_id == key_race.exam_id)
        ).all()
        topics = session.scalars(
            select(ExamTopicResult.correct).where(ExamTopicResult.exam_id == key_race.exam_id)
        ).all()
        assert (list(scores), list(topics)) == ([right], [right])
        regraded = session.scalar(select(Exam.regraded_at).where(Exam.id == key_race.exam_id))
        # Graded with B and then fixed, or graded with A from the start.
        assert (regraded is not None) == (first == "submit")
        assert (answers[0].original_key is not None) == (first == "submit")


def _check(session: Session, race: KeyRace) -> None:
    exam = owned_exam(session, FIXER, str(race.exam_id), lock=True)
    check_item(session, exam, 0, "A", utc_now())


@pytest.mark.parametrize("first", ["fix", "check"])
def test_a_key_fix_during_a_check_is_never_lost(
    db_engine: Engine, practice_race: KeyRace, first: str
) -> None:
    """Whichever takes the question first, the other waits and then sees its work (R10)."""
    errors: list[BaseException] = []
    holder, waiter = (_fix_key, _check) if first == "fix" else (_check, _fix_key)

    def run_waiter() -> None:
        try:
            with Session(db_engine) as session:
                waiter(_limited(session), practice_race)
                session.commit()
        except BaseException as exc:  # surfaced in the main thread
            errors.append(exc)

    with Session(db_engine) as session:
        holder(_limited(session), practice_race)
        thread = threading.Thread(target=run_waiter)
        thread.start()
        thread.join(timeout=1)
        assert thread.is_alive(), errors or "the second transaction did not wait"
        session.commit()
    thread.join(timeout=30)

    assert not errors, errors
    with Session(db_engine) as session:
        answers = session.scalars(select(Answer).where(Answer.exam_id == practice_race.exam_id))
        [row] = answers.all()
        # The check chose A and the fix made A the key: right either way.
        assert (row.chosen, row.key, row.is_correct) == ("A", "A", True)
        assert row.checked_at is not None
        # Checked with B and then fixed, or checked with A from the start.
        assert (row.original_key is not None) == (first == "check")
        exam = session.get(Exam, practice_race.exam_id)
        assert exam is not None
        assert (exam.status, exam.regraded_at) == ("in_progress", None)


def test_a_bank_reload_holds_the_questions_it_read_until_it_commits(
    db_engine: Engine, key_race: KeyRace
) -> None:
    """An admin key fix cannot land between the loader's read and its upsert.

    Otherwise the upsert would keep the admin's key while the loader re-graded
    past answers to the bank's key, read before the edit.
    """
    with db_engine.connect() as loader:  # one transaction, rolled back on close
        stored = _stored(loader, list(reversed(key_race.question_ids)))
        assert set(stored) == set(key_race.question_ids)
        with Session(db_engine) as admin:
            admin.execute(text("SET LOCAL lock_timeout = '200ms'"))
            with pytest.raises(OperationalError, match="lock timeout"):
                locked_question(admin, key_race.question_ids[0])
            admin.rollback()
        loader.rollback()
