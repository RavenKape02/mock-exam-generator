"""Building exams: the plan preview and, later, starting, taking and grading."""

from __future__ import annotations

import secrets
from typing import Annotated

from fastapi import APIRouter, Query
from sqlalchemy.orm import Session

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.models.users import QUESTION_COUNTS
from oplan_api.schemas.exams import ExamLevel, ExamPlan, ExamType, SubjectSlug
from oplan_api.services.exam_plan import build_for, exam_plan
from oplan_api.services.scope import ExamScope, ScopeError, resolve_scope
from oplan_api.services.usage import usage_for

router = APIRouter(tags=["exams"])


def new_seed() -> int:
    """A random seed that fits the ``exams.seed`` bigint."""
    return secrets.randbits(63)


def scope_or_error(
    db: Session, level: str, exam_type: str, subject: str | None, per_subject: int
) -> ExamScope:
    """Check the request's shape, then resolve the level and subjects (422 when wrong)."""
    if per_subject not in QUESTION_COUNTS:
        raise AppError(422, "validation", "Pick 10, 20, 30, 40, 50 or 60 questions per subject.")
    if (exam_type == "subject") != (subject is not None):
        raise AppError(
            422, "validation", "Name a subject for a one-subject exam, and only for one."
        )
    try:
        return resolve_scope(db, level, exam_type, subject)
    except ScopeError as exc:
        raise AppError(422, exc.code, exc.message) from None


# Declared before any /exams/{id} route, so "plan" is never read as an exam id.
@router.get("/exams/plan")
def plan(
    user: CurrentUser,
    db: DbSession,
    settings: AppSettings,
    level: ExamLevel,
    exam_type: Annotated[ExamType, Query(alias="type")] = "full",
    subject: SubjectSlug | None = None,
    per_subject: Annotated[int | None, Query(alias="perSubject")] = None,
) -> ExamPlan:
    """How many questions each topic would get, the total, the minutes and today's usage.

    It runs the same builder as ``POST /exams``, so the preview matches what is
    built unless the pool changes in between. ``perSubject`` defaults to the
    user's default count.
    """
    count = per_subject if per_subject is not None else user.default_count
    scope = scope_or_error(db, level, exam_type, subject, count)
    builds = build_for(db, user.clerk_id, scope, count, new_seed())
    return exam_plan(builds, settings.minutes_per_question, usage_for(db, user.clerk_id, settings))
