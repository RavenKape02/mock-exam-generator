"""A report sent while its account is being deleted cannot outlive the account.

The report request has already passed ``current_user`` when ``DELETE /me``
starts. Its insert then waits on the foreign key to the deleted user row and
fails once the deletion commits, so the student gets 404 and no report is left.
Real commits on two connections, cleaned up afterwards.
"""

from __future__ import annotations

import threading
import time
import uuid
from collections.abc import Iterator

import pytest
from sqlalchemy import Engine, delete, func, select, text
from sqlalchemy.orm import Session

from oplan_api.errors import AppError
from oplan_api.models import (
    DeletedUser,
    Exam,
    ExamItem,
    ExamSection,
    Question,
    QuestionReport,
    Topic,
    User,
)
from oplan_api.routers.reports import report_item
from oplan_api.schemas.reports import MyReport, ReportIn
from tests.factories import seeded_subject

USER = "user_racereport1"
QUESTION = "race-report-q-1"
TOPIC = "race-report-topic"


def _clean(engine: Engine) -> None:
    with engine.begin() as conn:
        conn.execute(delete(DeletedUser).where(DeletedUser.clerk_id == USER))
        conn.execute(delete(User).where(User.clerk_id == USER))  # cascades to exams, reports
        conn.execute(delete(Question).where(Question.id == QUESTION))
        conn.execute(delete(Topic).where(Topic.slug == TOPIC))


@pytest.fixture
def committed_exam(db_engine: Engine) -> Iterator[uuid.UUID]:
    """A committed user with one submitted exam of one item."""
    _clean(db_engine)
    with Session(db_engine) as session:
        subject = seeded_subject(session)
        session.add(User(clerk_id=USER))
        topic = Topic(subject_id=subject.id, slug=TOPIC, name="Made-up topic", sort_order=1)
        session.add(topic)
        session.flush()
        session.add(
            Question(
                id=QUESTION,
                subject_id=subject.id,
                topic_id=topic.id,
                stem="What is one plus one?",
                options=[{"label": "A", "text": "1"}, {"label": "B", "text": "2"}],
                key="B",
                sort_key=1,
            )
        )
        exam = Exam(
            user_id=USER,
            level_id=subject.level_id,
            type="full",
            per_subject=10,
            timed=False,
            question_count=1,
            seed=1,
            status="done",
            submitted_at=func.now(),
            submit_reason="submit",
        )
        session.add(exam)
        session.flush()
        session.add(
            ExamSection(
                exam_id=exam.id, position=0, subject_id=subject.id, question_count=1, minutes=1
            )
        )
        session.flush()
        session.add(
            ExamItem(
                exam_id=exam.id,
                position=0,
                number=1,
                section_position=0,
                subject_id=subject.id,
                topic_id=topic.id,
                question_id=QUESTION,
            )
        )
        session.commit()
        exam_id = exam.id
    try:
        yield exam_id
    finally:
        _clean(db_engine)


def _wait_for_a_lock_wait(engine: Engine, timeout: float = 10.0) -> None:
    """Block until some backend of this database waits on a lock (the report's insert)."""
    deadline = time.monotonic() + timeout
    query = text(
        "select count(*) from pg_stat_activity "
        "where datname = current_database() and wait_event_type = 'Lock'"
    )
    with engine.connect() as conn:
        while time.monotonic() < deadline:
            if conn.execute(query).scalar_one():
                return
            time.sleep(0.02)
    raise AssertionError("the report never waited on the deleted account")


def test_a_report_during_deletion_leaves_no_row(
    db_engine: Engine, committed_exam: uuid.UUID
) -> None:
    outcome: list[BaseException | MyReport] = []
    passed_auth = threading.Event()
    deletion_started = threading.Event()

    def report_tab() -> None:
        try:
            with Session(db_engine) as session:
                user = session.get(User, USER)  # what current_user handed the route
                assert user is not None
                session.commit()
                passed_auth.set()
                deletion_started.wait(10)
                outcome.append(
                    report_item(str(committed_exam), 0, ReportIn(reason="unclear"), user, session)
                )
        except BaseException as exc:  # inspected in the main thread
            outcome.append(exc)

    thread = threading.Thread(target=report_tab)
    thread.start()
    assert passed_auth.wait(10)
    # DELETE /me: the row goes and the tombstone is written, then the transaction stays
    # open while Clerk is called.
    with Session(db_engine) as deleting:
        deleting.execute(delete(User).where(User.clerk_id == USER))
        deleting.add(DeletedUser(clerk_id=USER))
        deleting.flush()
        deletion_started.set()
        _wait_for_a_lock_wait(db_engine)
        deleting.commit()
    thread.join(timeout=30)

    assert len(outcome) == 1
    error = outcome[0]
    assert isinstance(error, AppError)
    assert error.status_code == 404
    with Session(db_engine) as session:
        left = session.scalar(
            select(func.count())
            .select_from(QuestionReport)
            .where(QuestionReport.reporter_id == USER)
        )
    assert left == 0
