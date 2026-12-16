"""Any user's exam for the admin, with its numbered questions."""

from __future__ import annotations

from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamItem, Question, Subject, Topic
from oplan_api.schemas.admin.exams import AdminExam, AdminExamItem
from oplan_api.services.exam_access import ExamNotFoundError, parse_exam_id
from oplan_api.services.records import WIRE_STATUS, exam_record
from oplan_api.services.text import snippet


def exam_items(session: Session, exam: Exam) -> list[AdminExamItem]:
    """The exam's questions by number, each with its stem on one line."""
    rows = session.execute(
        select(
            ExamItem.number,
            ExamItem.question_id,
            Subject.slug,
            Topic.slug,
            ExamItem.is_repeat,
            Question.stem,
        )
        .join(Subject, Subject.id == ExamItem.subject_id)
        .join(Topic, Topic.id == ExamItem.topic_id)
        .join(Question, Question.id == ExamItem.question_id)
        .where(ExamItem.exam_id == exam.id)
        .order_by(ExamItem.number)
    )
    return [
        AdminExamItem(
            n=n,
            question_id=question_id,
            subject=subject,
            topic=topic,
            is_repeat=repeat,
            snippet=snippet(stem),
        )
        for n, question_id, subject, topic, repeat, stem in rows
    ]


def lookup_exam(session: Session, raw_id: str, tz: ZoneInfo) -> AdminExam | None:
    """The exam with this id, whoever owns it, or None (a malformed id is simply not found)."""
    try:
        exam_id = parse_exam_id(raw_id)
    except ExamNotFoundError:
        return None
    exam = session.get(Exam, exam_id)
    if exam is None:
        return None
    abandoned = exam.status == "abandoned"
    return AdminExam(
        record=None if abandoned else exam_record(session, exam, tz),
        status="abandoned" if abandoned else WIRE_STATUS[exam.status],
        user_id=exam.user_id,
        items=exam_items(session, exam),
    )
