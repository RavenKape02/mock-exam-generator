"""Two submits of the same exam at the same moment grade it once (real commits, cleaned up)."""

import threading
import uuid
from collections.abc import Iterator

import pytest
from sqlalchemy import Engine, delete, func, select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Question, SeenQuestion, Topic, User
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.exam_access import owned_exam
from oplan_api.services.submit import submit_exam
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
