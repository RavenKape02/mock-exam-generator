"""Building exams: the plan preview and starting an exam.

``POST /exams`` checks the session token, then the Turnstile token, and only
then touches the database: ``verified_start`` is declared before
``CurrentUser``, and FastAPI solves dependencies in declaration order, so a
failed Turnstile check never even creates the ``users`` row.
"""

from __future__ import annotations

import logging
import secrets
import uuid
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
    PRACTICE_COUNTS,
    CreatedExam,
    CreateExam,
    ExamLevel,
    ExamMode,
    ExamPlan,
    ExamType,
    PracticeSource,
    SubjectSlug,
    TopicSlug,
    practice_shape_error,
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
from oplan_api.services.scope import (
    ExamSpec,
    ScopeError,
    resolve_from_exam,
    resolve_scope,
    resolve_topic,
)
from oplan_api.services.turnstile import TurnstileError, client_ip, verify_turnstile
from oplan_api.services.usage import usage_for
from oplan_api.services.user_lock import lock_user

logger = logging.getLogger(__name__)
router = APIRouter(tags=["exams"])


def new_seed() -> int:
    """A random seed that fits the ``exams.seed`` bigint."""
    return secrets.randbits(63)


def spec_or_error(
    db: Session,
    user_id: str,
    *,
    level: str,
    exam_type: ExamType,
    subject: str | None,
    per_subject: int,
    timed: bool,
    mode: ExamMode = "mock",
    source: PracticeSource | None = None,
    topic: str | None = None,
    from_exam: uuid.UUID | None = None,
) -> ExamSpec:
    """Check the request's shape, then resolve the level, subjects, topic and source exam.

    Wrong input is 422. ``fromExam`` must be the user's own done exam, else 404
    (an in-progress, abandoned or someone else's exam reads as missing); its
    sections become the subjects. A practice ``source`` defaults to ``'fresh'``.
    Both ``GET /exams/plan`` and ``POST /exams`` come through here, so the
    preview refuses what a start would.
    """
    if mode == "practice" and source is None:
        source = "fresh"
    if mode == "mock" and per_subject not in QUESTION_COUNTS:
        raise AppError(422, "validation", "Pick 10, 20, 30, 40, 50 or 60 questions per subject.")
    if (exam_type == "subject") != (subject is not None):
        raise AppError(
            422, "validation", "Name a subject for a one-subject exam, and only for one."
        )
    shape = practice_shape_error(
        mode=mode,
        source=source,
        exam_type=exam_type,
        per_subject=per_subject,
        timed=timed,
        topic=topic,
        from_exam=from_exam,
    )
    if shape is not None:
        raise AppError(422, "validation", shape)
    source_exam = None
    try:
        scope = resolve_scope(db, level, exam_type, subject)
        resolved = (
            resolve_topic(db, scope.subjects[0], topic)
            if topic is not None and scope.subject is not None
            else None
        )
        if from_exam is not None:
            scope, source_exam = resolve_from_exam(db, user_id, from_exam, scope)
    except ScopeError as exc:
        status = 404 if exc.code == "not_found" else 422
        raise AppError(status, exc.code, exc.message) from None
    return ExamSpec(
        scope=scope,
        per_subject=per_subject,
        timed=timed,
        mode=mode,
        source=source,
        topic=resolved,
        from_exam=source_exam,
    )


@router.get("/exams")
def read_exams(
    user: CurrentUser,
    db: DbSession,
    settings: AppSettings,
    status: ExamStatus | None = None,
    exam_type: Annotated[ExamType | None, Query(alias="type")] = None,
    level: ExamLevel | None = None,
    mode: ExamMode | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    cursor: Annotated[str | None, Query(max_length=200)] = None,
) -> ExamList:
    """The user's exams, newest first, in pages. Abandoned exams are left out."""
    try:
        after = decode_cursor(cursor) if cursor else None
    except CursorError:
        raise AppError(422, "validation", "That page link is not valid.") from None
    filters = ExamFilter(
        status=status.replace("-", "_") if status else None,
        type=exam_type,
        level=level,
        mode=mode,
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
    mode: ExamMode = "mock",
    source: PracticeSource | None = None,
    topic: Annotated[TopicSlug | None, Query()] = None,
    from_exam: Annotated[uuid.UUID | None, Query(alias="fromExam")] = None,
) -> ExamPlan:
    """How many questions each topic would get, the total, the minutes and today's usage.

    It runs the same builder as ``POST /exams``, so the preview matches what is
    built unless the pool changes in between. ``perSubject`` defaults to the
    user's default count; for practice it is the total and defaults to that
    count capped at 30. ``mode``, ``source``, ``topic`` and ``fromExam`` are
    checked as ``POST /exams`` checks them. A mistakes practice also reports
    ``mistakes``, the retryable mistakes before the count cap.
    """
    if per_subject is not None:
        count = per_subject
    elif mode == "practice":
        count = min(user.default_count, max(PRACTICE_COUNTS))
    else:
        count = user.default_count
    spec = spec_or_error(
        db,
        user.clerk_id,
        level=level,
        exam_type=exam_type,
        subject=subject,
        per_subject=count,
        timed=False,
        mode=mode,
        source=source,
        topic=topic,
        from_exam=from_exam,
    )
    builds = build_for(db, user.clerk_id, spec, new_seed())
    usage = usage_for(db, user.clerk_id, settings)
    return exam_plan(builds, settings.minutes_per_question, usage, spec.charges_limit)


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
    """Build and save a new mock or practice exam and charge today's limit, in one transaction.

    A mistakes practice is not charged (``ExamSpec.charges_limit``). With no
    mistakes left to retry it is a 409 ``no_questions``. The student is locked
    first, so an exam and a Quick 5 started at the same moment never share a new
    question.
    """
    spec = spec_or_error(
        db,
        user.clerk_id,
        level=start.level,
        exam_type=start.type,
        subject=start.subject,
        per_subject=start.per_subject,
        timed=start.timed,
        mode=start.mode,
        source=start.source,
        topic=start.topic,
        from_exam=start.from_exam,
    )
    if not lock_user(db, user.clerk_id):
        # The account was deleted while this request ran.
        raise AppError(404, "no_account", "We could not find your account.")
    try:
        started = start_exam(db, user.clerk_id, spec, new_seed(), settings)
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
        message = (
            "There are no mistakes to retry here."
            if spec.source == "mistakes"
            else "There are no questions for this exam yet."
        )
        raise AppError(409, "no_questions", message) from None
    db.commit()
    return CreatedExam(id=started.exam.id, short_by=started.short_by)
