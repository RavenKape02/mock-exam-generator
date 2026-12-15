"""The progress page: every done exam of one level, by subject and by topic."""

from __future__ import annotations

from collections import defaultdict
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSubjectScore, Level, Subject
from oplan_api.schemas.insights import ProgressReport, SubjectTrend, TrendPoint
from oplan_api.services.mistakes import mistake_count
from oplan_api.services.saved import saved_count
from oplan_api.services.scoring import percent
from oplan_api.services.timeutil import local_day
from oplan_api.services.topic_totals import topic_totals, weakest

WEAKEST_COUNT = 4


def level_id_of(session: Session, slug: str) -> int:
    """The id of the level ``slug`` (both levels are seeded by the first migration)."""
    return session.execute(select(Level.id).where(Level.slug == slug)).scalar_one()


def subject_trends(
    session: Session, user_id: str, level_id: int, tz: ZoneInfo
) -> list[SubjectTrend]:
    """One trend per subject of the level, in subject order, each oldest exam first.

    A subject's trend has a point for every done mock that had the subject,
    one-subject mocks included. Practice stays out of the trend (its topic
    results still count elsewhere). A subject with no exams yet has an empty trend.
    """
    subjects = session.execute(
        select(Subject.id, Subject.slug)
        .where(Subject.level_id == level_id)
        .order_by(Subject.sort_order, Subject.id)
    ).all()
    rows = session.execute(
        select(
            ExamSubjectScore.subject_id,
            Exam.id,
            # Done exams always have a submit time; coalesce keeps the type non-null.
            func.coalesce(Exam.submitted_at, Exam.created_at),
            ExamSubjectScore.correct,
            ExamSubjectScore.total,
        )
        .join(Exam, Exam.id == ExamSubjectScore.exam_id)
        .where(
            Exam.user_id == user_id,
            Exam.status == "done",
            Exam.level_id == level_id,
            Exam.mode == "mock",
        )
        .order_by(Exam.submitted_at, Exam.id)
    ).all()
    points: dict[int, list[TrendPoint]] = defaultdict(list)
    for subject_id, exam_id, submitted_at, correct, total in rows:
        points[subject_id].append(
            TrendPoint(
                exam_id=exam_id,
                date=local_day(submitted_at, tz),
                percent=percent(correct, total),
            )
        )
    return [SubjectTrend(slug=slug, trend=points[subject_id]) for subject_id, slug in subjects]


def progress_report(session: Session, user_id: str, level: str, tz: ZoneInfo) -> ProgressReport:
    """Trends, topic totals and the weakest topics over every done exam of ``level``.

    ``mistakes`` is how many of the level's mistakes can be retried now
    (``services/mistakes.py``), for the Progress page's retry button, and
    ``saved`` how many of its questions are saved, for the saved questions link.
    """
    level_id = level_id_of(session, level)
    totals = topic_totals(session, user_id, level_id)
    return ProgressReport(
        subjects=subject_trends(session, user_id, level_id, tz),
        topics=[t.score() for t in totals],
        weakest=weakest(totals, WEAKEST_COUNT),
        mistakes=mistake_count(session, user_id, level_id),
        saved=saved_count(session, user_id, level_id),
    )
