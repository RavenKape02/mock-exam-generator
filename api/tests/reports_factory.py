"""Made-up submitted exams and question reports for the report tests."""

from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from oplan_api.models import Question, QuestionReport, Subject, User
from oplan_api.services.timeutil import utc_now
from tests.factories import add_item, add_section, make_exam
from tests.papers import PaperExam, paper_exam


def done_paper(session: Session, user: User) -> PaperExam:
    """The five-question paper exam, already submitted (no answers saved, which reports skip)."""
    return paper_exam(session, user, status="done", submitted_at=utc_now(), submit_reason="submit")


def exam_of(
    session: Session, user: User, subject: Subject, questions: list[Question], **exam_fields: Any
) -> PaperExam:
    """Another exam (in progress unless told), of one section, holding existing questions."""
    exam = make_exam(session, user, question_count=len(questions), **exam_fields)
    add_section(session, exam, subject)
    for position, question in enumerate(questions):
        add_item(session, exam, question, position)
    return PaperExam(exam=exam, questions=questions)


def done_exam_of(
    session: Session, user: User, subject: Subject, questions: list[Question]
) -> PaperExam:
    """Another submitted exam, of one section, holding questions that already exist."""
    return exam_of(
        session,
        user,
        subject,
        questions,
        status="done",
        submitted_at=utc_now(),
        submit_reason="submit",
    )


def make_report(
    session: Session, user: User, paper: PaperExam, position: int = 0, **fields: Any
) -> QuestionReport:
    """A report by ``user`` on item ``position`` of ``paper`` (open, "unclear", unless told)."""
    values: dict[str, Any] = {"reason": "unclear"}
    values.update(fields)
    report = QuestionReport(
        question_id=paper.questions[position].id,
        reporter_id=user.clerk_id,
        exam_id=paper.exam.id,
        position=position,
        **values,
    )
    session.add(report)
    session.flush()
    return report
