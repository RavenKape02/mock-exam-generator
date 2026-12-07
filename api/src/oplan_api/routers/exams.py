"""Building exams: the plan preview and starting an exam.

``POST /exams`` checks the session token, then the Turnstile token, and only
then touches the database: ``verified_start`` is declared before
``CurrentUser``, and FastAPI solves dependencies in declaration order, so a
failed Turnstile check never even creates the ``users`` row.
"""

from __future__ import annotations

import logging
import secrets
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session

from oplan_api.auth.clerk import ClerkSession
from oplan_api.auth.deps import CurrentUser, clerk_session
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.http_client import HttpClient
from oplan_api.models.users import QUESTION_COUNTS
from oplan_api.rate_limit import PlanRateLimit, StartRateLimit
from oplan_api.schemas.exam_record import ExamList, ExamStatus
from oplan_api.schemas.exams import (
    CreatedExam,
    CreateExam,
    ExamLevel,
    ExamPlan,
    ExamType,
    SubjectSlug,
)
from oplan_api.services.exam_create import (
    DailyLimitError,
    ExamInProgressError,
    NoQuestionsError,
    start_exam,
)
from oplan_api.services.exam_list import CursorError, ExamFilter, decode_cursor, list_exams
from oplan_api.services.exam_plan import build_for, exam_plan
from oplan_api.services.records import exam_records
from oplan_api.services.scope import ExamScope, ScopeError, resolve_scope
from oplan_api.services.turnstile import TurnstileError, client_ip, verify_turnstile
from oplan_api.services.usage import usage_for

logger = logging.getLogger(__name__)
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


@router.get("/exams")
def read_exams(
    user: CurrentUser,
    db: DbSession,
    settings: AppSettings,
    status: ExamStatus | None = None,
    exam_type: Annotated[ExamType | None, Query(alias="type")] = None,
    level: ExamLevel | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    cursor: Annotated[str | None, Query(max_length=200)] = None,
) -> ExamList:
    """The user's exams, newest first, in pages. Abandoned exams are left out."""
    try:
        after = decode_cursor(cursor) if cursor else None
    except CursorError:
        raise AppError(422, "validation", "That page link is not valid.") from None
    filters = ExamFilter(
        status=status.replace("-", "_") if status else None, type=exam_type, level=level
    )
    exams, next_cursor = list_exams(db, user.clerk_id, filters, limit, after)
    return ExamList(items=exam_records(db, exams, settings.tz), next_cursor=next_cursor)


# Declared before any /exams/{id} route, so "plan" is never read as an exam id.
@router.get("/exams/plan", dependencies=[PlanRateLimit])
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


def verified_start(
    body: CreateExam,
    request: Request,
    _session: Annotated[ClerkSession, Depends(clerk_session)],
    http: HttpClient,
    settings: AppSettings,
) -> CreateExam:
    """The start-exam request, once its Turnstile token is confirmed (403 otherwise).

    It needs a valid session token first, so anonymous requests cannot burn
    Turnstile checks, and it does no database work.
    """
    secret = settings.turnstile_secret_key
    try:
        verify_turnstile(
            http,
            secret=secret.get_secret_value() if secret else None,
            token=body.turnstile_token,
            remote_ip=client_ip(request.headers),
            allowed_hostnames=settings.turnstile_allowed_hostnames,
            allow_test_keys=not settings.is_production,
        )
    except TurnstileError as exc:
        logger.info("turnstile check failed: %s", exc)
        raise AppError(
            403,
            "turnstile_failed",
            "We could not confirm you are a person. Please try again.",
        ) from None
    return body


@router.post("/exams", status_code=201, dependencies=[StartRateLimit])
def create_exam(
    start: Annotated[CreateExam, Depends(verified_start)],
    user: CurrentUser,
    db: DbSession,
    settings: AppSettings,
) -> CreatedExam:
    """Build and save a new exam and charge its questions to today's limit, in one transaction."""
    scope = scope_or_error(db, start.level, start.type, start.subject, start.per_subject)
    try:
        started = start_exam(
            db, user.clerk_id, scope, start.per_subject, start.timed, new_seed(), settings
        )
    except ExamInProgressError as exc:
        raise AppError(
            409,
            "in_progress",
            "You already have an exam in progress. Continue it or discard it first.",
            details={"id": str(exc.exam_id)},
        ) from None
    except DailyLimitError as exc:
        raise AppError(
            409,
            "daily_limit",
            "This exam would pass today's question limit. The limit resets at midnight.",
            details={"usedToday": exc.used_today, "left": exc.left},
        ) from None
    except NoQuestionsError:
        raise AppError(409, "no_questions", "There are no questions for this exam yet.") from None
    db.commit()
    return CreatedExam(id=started.exam.id, short_by=started.short_by)
