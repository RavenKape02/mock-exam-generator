"""Overall scores of done exams, as whole percents."""

from __future__ import annotations

from zoneinfo import ZoneInfo

from sqlalchemy import func, select, tuple_
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSubjectScore
from oplan_api.schemas.results import ScorePoint
from oplan_api.services.timeutil import local_day


def percent(correct: int, total: int) -> int:
    """``correct / total`` as a whole percent, halves rounded up (like JavaScript's
    ``Math.round``), and 0 for an empty total."""
    if total <= 0:
        return 0
    return (200 * correct + total) // (2 * total)


def previous_score(session: Session, exam: Exam, tz: ZoneInfo) -> ScorePoint | None:
    """The last done mock with the same level, type and subject as ``exam``, before it.

    For a done exam, "before" means submitted earlier; an in-progress exam
    gets the latest done one. Practice is never compared and never compared
    against: a practice exam gets None, and a mock skips earlier practice.
    """
    if exam.mode != "mock":
        return None
    query = select(Exam).where(
        Exam.mode == "mock",
        Exam.user_id == exam.user_id,
        Exam.status == "done",
        Exam.level_id == exam.level_id,
        Exam.type == exam.type,
        Exam.subject_id.is_not_distinct_from(exam.subject_id),
        Exam.id != exam.id,
    )
    if exam.submitted_at is not None:
        query = query.where(tuple_(Exam.submitted_at, Exam.id) < tuple_(exam.submitted_at, exam.id))
    earlier = session.scalar(query.order_by(Exam.submitted_at.desc(), Exam.id.desc()).limit(1))
    if earlier is None or earlier.submitted_at is None:
        return None
    correct, total = session.execute(
        select(
            func.coalesce(func.sum(ExamSubjectScore.correct), 0),
            func.coalesce(func.sum(ExamSubjectScore.total), 0),
        ).where(ExamSubjectScore.exam_id == earlier.id)
    ).one()
    return ScorePoint(
        id=earlier.id,
        date=local_day(earlier.submitted_at, tz),
        percent=percent(int(correct), int(total)),
    )
