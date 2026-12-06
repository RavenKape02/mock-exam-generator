"""Reports racing other writes, with real commits on two connections (cleaned up afterwards).

- A report sent while its account is being deleted cannot outlive the account.
  The request has already passed ``current_user`` when ``DELETE /me`` starts. Its
  insert then waits on the foreign key to the deleted user row and fails once the
  deletion commits, so the student gets 404 and no report is left.
- Two reports of one question sent at once leave one open report, and a report
  that waits on an admin closing the open one opens a new report. Both rest on the
  upsert's ``ON CONFLICT`` matching the partial unique index
  ``question_reports_one_open``.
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
    AuditLog,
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
from oplan_api.services.admin.reports import close_report, locked_report
from oplan_api.services.reports import save_report
from tests.factories import seeded_subject

USER = "user_racereport1"
QUESTION = "race-report-q-1"
TOPIC = "race-report-topic"


def _clean(engine: Engine) -> None:
    with engine.begin() as conn:
        conn.execute(delete(AuditLog).where(AuditLog.target_id == QUESTION))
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
    """Block until some backend of this database waits on a lock (the second writer)."""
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
    raise AssertionError("the second writer never waited on a lock")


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


def _report_in_thread(
    engine: Engine, exam_id: uuid.UUID, report: ReportIn
) -> tuple[threading.Thread, list[BaseException | MyReport]]:
    """Send ``report`` on item 0 from another connection, committing when it returns."""
    outcome: list[BaseException | MyReport] = []

    def run() -> None:
        try:
            with Session(engine) as session:
                item = session.get(ExamItem, (exam_id, 0))
                assert item is not None
                outcome.append(save_report(session, USER, item, report))
                session.commit()
        except BaseException as exc:  # inspected in the main thread
            outcome.append(exc)

    thread = threading.Thread(target=run)
    thread.start()
    return thread, outcome


def _reports(engine: Engine) -> list[tuple[str, str, str | None]]:
    with Session(engine) as session:
        rows = session.execute(
            select(QuestionReport.status, QuestionReport.reason, QuestionReport.note)
            .where(QuestionReport.reporter_id == USER)
            .order_by(QuestionReport.id)
        )
        return [(status, reason, note) for status, reason, note in rows]


def test_two_reports_at_once_leave_one_open_report(
    db_engine: Engine, committed_exam: uuid.UUID
) -> None:
    with Session(db_engine) as first:
        item = first.get(ExamItem, (committed_exam, 0))
        assert item is not None
        save_report(first, USER, item, ReportIn(reason="unclear", note="first"))
        # The first insert is not committed yet: the second waits on it.
        thread, outcome = _report_in_thread(
            db_engine, committed_exam, ReportIn(reason="answer_key_wrong", note="second")
        )
        _wait_for_a_lock_wait(db_engine)
        first.commit()
    thread.join(timeout=30)

    assert len(outcome) == 1
    assert isinstance(outcome[0], MyReport)
    assert _reports(db_engine) == [("open", "answer_key_wrong", "second")]


def test_a_report_waiting_on_an_admin_close_opens_a_new_report(
    db_engine: Engine, committed_exam: uuid.UUID
) -> None:
    with Session(db_engine) as session:
        item = session.get(ExamItem, (committed_exam, 0))
        assert item is not None
        save_report(session, USER, item, ReportIn(reason="unclear"))
        session.commit()
        report_id = session.scalars(
            select(QuestionReport.id).where(QuestionReport.reporter_id == USER)
        ).one()

    with Session(db_engine) as admin:
        report = locked_report(admin, report_id)
        assert report is not None
        close_report(admin, report, "resolved", None, "user_admin_race")
        # The admin's update holds the row: the student's upsert waits on it.
        thread, outcome = _report_in_thread(
            db_engine, committed_exam, ReportIn(reason="figure_problem", note="still wrong")
        )
        _wait_for_a_lock_wait(db_engine)
        admin.commit()
    thread.join(timeout=30)

    assert len(outcome) == 1
    assert isinstance(outcome[0], MyReport)
    assert _reports(db_engine) == [
        ("resolved", "unclear", None),
        ("open", "figure_problem", "still wrong"),
    ]
