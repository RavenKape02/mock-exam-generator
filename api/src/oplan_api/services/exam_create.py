"""Starting an exam: build it, save it and charge the daily limit, all or nothing."""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import insert, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, ExamItem, ExamSection
from oplan_api.services.builder import PlannedItem, SubjectBuild, lay_out, section_minutes
from oplan_api.services.exam_plan import build_for
from oplan_api.services.scope import ExamSpec
from oplan_api.services.timeutil import local_day, utc_now
from oplan_api.services.usage import charge_questions, questions_used


class ExamInProgressError(Exception):
    """The user already has an exam in progress (resume it or abandon it first)."""

    def __init__(self, exam_id: uuid.UUID) -> None:
        self.exam_id = exam_id
        super().__init__(f"exam {exam_id} is in progress")


class DailyLimitError(Exception):
    """Starting this exam would pass today's question limit."""

    def __init__(self, used_today: int, left: int) -> None:
        self.used_today = used_today
        self.left = left
        super().__init__(f"daily limit: {used_today} used, {left} left")


class NoQuestionsError(Exception):
    """No servable question exists for any subject of the exam."""


@dataclass(frozen=True, slots=True)
class StartedExam:
    exam: Exam
    builds: list[SubjectBuild]

    @property
    def short_by(self) -> dict[str, int]:
        return {b.pool.subject.slug: b.short_by for b in self.builds}


def in_progress_exam_id(session: Session, user_id: str) -> uuid.UUID | None:
    return session.scalar(
        select(Exam.id).where(Exam.user_id == user_id, Exam.status == "in_progress")
    )


def start_exam(
    session: Session,
    user_id: str,
    spec: ExamSpec,
    seed: int,
    settings: Settings,
    now: datetime | None = None,
) -> StartedExam:
    """Build and save a new exam for ``user_id``, and charge its questions to today.

    A mock and a fresh practice are charged; a mistakes practice is not
    (``spec.charges_limit``), so it skips both limit checks and the charge.
    Nothing is committed here: the caller commits on success. On any error
    the work done so far is rolled back before the error is raised.
    """
    if (current := in_progress_exam_id(session, user_id)) is not None:
        raise ExamInProgressError(current)

    scope = spec.scope
    day = local_day(now or utc_now(), settings.tz)
    used = questions_used(session, user_id, day)
    # Cheap refusal before building: nothing is left today.
    if spec.charges_limit and used >= settings.daily_limit:
        raise DailyLimitError(used, 0)

    builds = build_for(session, user_id, spec, seed)
    items = lay_out(builds)
    if not items:
        raise NoQuestionsError
    # Check what was built, not what was asked for: a short subject may fit.
    # This runs before the insert, so there is nothing to roll back.
    if spec.charges_limit and used + len(items) > settings.daily_limit:
        raise DailyLimitError(used, max(settings.daily_limit - used, 0))

    exam = Exam(
        user_id=user_id,
        level_id=scope.level.id,
        type=scope.type,
        subject_id=scope.subject.id if scope.subject else None,
        per_subject=spec.per_subject,
        timed=spec.timed,
        question_count=len(items),
        seed=seed,
        mode=spec.mode,
        source=spec.source,
        topic_id=spec.topic.id if spec.topic is not None else None,
        from_exam_id=spec.from_exam.id if spec.from_exam is not None else None,
    )
    session.add(exam)
    try:
        session.flush()
    except IntegrityError:
        # Another request started an exam between the check and the insert.
        session.rollback()
        raced = in_progress_exam_id(session, user_id)
        if raced is None:
            raise
        raise ExamInProgressError(raced) from None

    _save_layout(session, exam, builds, items, settings.minutes_per_question)

    if (
        spec.charges_limit
        and charge_questions(session, user_id, day, len(items), settings.daily_limit) is None
    ):
        session.rollback()
        used = questions_used(session, user_id, day)
        raise DailyLimitError(used, max(settings.daily_limit - used, 0))
    return StartedExam(exam=exam, builds=builds)


def _save_layout(
    session: Session,
    exam: Exam,
    builds: list[SubjectBuild],
    items: list[PlannedItem],
    minutes_per_question: float,
) -> None:
    """Insert the exam's sections (one per subject that got questions) and items."""
    filled = [b for b in builds if b.count > 0]
    session.execute(
        insert(ExamSection),
        [
            {
                "exam_id": exam.id,
                "position": position,
                "subject_id": build.pool.subject.id,
                "question_count": build.count,
                "minutes": section_minutes(build.count, minutes_per_question),
            }
            for position, build in enumerate(filled)
        ],
    )
    session.execute(
        insert(ExamItem),
        [
            {
                "exam_id": exam.id,
                "position": item.position,
                "number": item.number,
                "section_position": item.section_position,
                "subject_id": item.subject_id,
                "topic_id": item.question.topic_id,
                "question_id": item.question.id,
                "passage_id": item.question.passage_id,
                "is_repeat": item.is_repeat,
            }
            for item in items
        ],
    )
