"""The student dashboard for one level, in a handful of queries."""

from __future__ import annotations

import uuid
from collections.abc import Sequence
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, ExamSubjectScore
from oplan_api.schemas.insights import Dashboard
from oplan_api.schemas.results import ScorePoint
from oplan_api.services.progress_report import level_id_of
from oplan_api.services.records import exam_records
from oplan_api.services.scoring import percent
from oplan_api.services.timeutil import local_day
from oplan_api.services.topic_totals import topic_totals, weakest
from oplan_api.services.usage import usage_for

RECENT_COUNT = 4
WEAK_TOPIC_COUNT = 4
# The dashboard chart shows the latest full exams; the progress page has them all.
FULL_TREND_COUNT = 20


def _latest_done(
    session: Session,
    user_id: str,
    level_id: int,
    limit: int,
    exam_type: str | None = None,
    mode: str | None = None,
) -> list[Exam]:
    query = select(Exam).where(
        Exam.user_id == user_id, Exam.status == "done", Exam.level_id == level_id
    )
    if exam_type is not None:
        query = query.where(Exam.type == exam_type)
    if mode is not None:
        query = query.where(Exam.mode == mode)
    return list(
        session.scalars(query.order_by(Exam.submitted_at.desc(), Exam.id.desc()).limit(limit))
    )


def score_points(session: Session, exams: Sequence[Exam], tz: ZoneInfo) -> list[ScorePoint]:
    """Each done exam's overall score, in the given order."""
    if not exams:
        return []
    sums: dict[uuid.UUID, tuple[int, int]] = {
        exam_id: (int(correct), int(total))
        for exam_id, correct, total in session.execute(
            select(
                ExamSubjectScore.exam_id,
                func.sum(ExamSubjectScore.correct),
                func.sum(ExamSubjectScore.total),
            )
            .where(ExamSubjectScore.exam_id.in_([exam.id for exam in exams]))
            .group_by(ExamSubjectScore.exam_id)
        )
    }
    points = []
    for exam in exams:
        correct, total = sums.get(exam.id, (0, 0))
        points.append(
            ScorePoint(
                id=exam.id,
                date=local_day(exam.submitted_at or exam.created_at, tz),
                percent=percent(correct, total),
            )
        )
    return points


def dashboard(session: Session, user_id: str, level: str, settings: Settings) -> Dashboard:
    """The in-progress exam, the latest done exams of ``level``, the full-mock trend,
    the latest done mock with its weakest topics, and today's usage.

    Practice is listed in ``recent`` but never becomes ``latest_done`` and never
    joins the trend: only mocks are scores to compare.
    """
    level_id = level_id_of(session, level)
    running = session.scalar(
        select(Exam).where(Exam.user_id == user_id, Exam.status == "in_progress")
    )
    recent = _latest_done(session, user_id, level_id, RECENT_COUNT)
    full = _latest_done(session, user_id, level_id, FULL_TREND_COUNT, exam_type="full", mode="mock")
    latest = next((exam for exam in recent if exam.mode == "mock"), None)
    if latest is None and len(recent) == RECENT_COUNT:
        # Every recent exam is practice, so the latest mock (if any) is further back.
        older = _latest_done(session, user_id, level_id, 1, mode="mock")
        latest = older[0] if older else None
    extra = [latest] if latest is not None and latest not in recent else []

    records = exam_records(session, [*([running] if running else []), *recent, *extra], settings.tz)
    in_progress = records.pop(0) if running else None
    latest_record = records.pop() if extra else None
    if latest is not None and not extra:
        latest_record = records[recent.index(latest)]
    weak = (
        weakest(topic_totals(session, user_id, level_id, exam_id=latest.id), WEAK_TOPIC_COUNT)
        if latest
        else []
    )
    return Dashboard(
        in_progress=in_progress,
        latest_done=latest_record,
        recent=records,
        full_trend=score_points(session, list(reversed(full)), settings.tz),
        weak_topics=weak,
        usage=usage_for(session, user_id, settings),
    )
