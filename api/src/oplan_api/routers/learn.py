"""Learn: today's review, a new Quick 5, and the answers the phone sends in the background.

These routes send keys with the questions, so feedback on the phone is instant.
They never send a question that is in the student's open exam.
"""

from __future__ import annotations

import secrets

from fastapi import APIRouter, Response
from sqlalchemy.exc import IntegrityError

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.rate_limit import LearnRateLimit, QuickRateLimit
from oplan_api.schemas.exams import ExamLevel
from oplan_api.schemas.learn import LearnReview, QuickFive, QuickFiveIn, SyncIn, SyncOut
from oplan_api.services.exam_create import DailyLimitError
from oplan_api.services.learn.quick5 import NoNewQuestionsError, quick_five
from oplan_api.services.learn.review import daily_review
from oplan_api.services.learn.sync import save_batch
from oplan_api.services.progress_report import level_id_of
from oplan_api.services.scope import ScopeError, resolve_scope, resolve_topic
from oplan_api.services.user_lock import lock_user

router = APIRouter(tags=["learn"])


def no_account() -> AppError:
    """The account was deleted, in another tab, while this request ran."""
    return AppError(404, "no_account", "We could not find your account.")


@router.get("/learn/review")
def read_review(
    user: CurrentUser, db: DbSession, settings: AppSettings, level: ExamLevel, response: Response
) -> LearnReview:
    """The questions due for review today, with their keys. Empty when nothing is due."""
    response.headers["Cache-Control"] = "no-store"
    return daily_review(db, user.clerk_id, level_id_of(db, level), settings)


@router.post(
    "/learn/quick-5",
    dependencies=[QuickRateLimit],
    responses={
        404: {"description": "The account was deleted (no_account)"},
        409: {"description": "Nothing left today (daily_limit) or nothing new (no_new_questions)"},
    },
)
def start_quick_five(
    body: QuickFiveIn, user: CurrentUser, db: DbSession, settings: AppSettings, response: Response
) -> QuickFive:
    """Five new questions of one topic, or the ones already given out and not finished.

    A new set takes its questions from today's limit; a set returned again takes
    nothing. With fewer than five new questions, or fewer left today, it gives
    what there is.
    """
    response.headers["Cache-Control"] = "no-store"
    user_id = user.clerk_id
    try:
        scope = resolve_scope(db, body.level, "subject", body.subject)
        topic = resolve_topic(db, scope.subjects[0], body.topic)
    except ScopeError as exc:
        raise AppError(422, exc.code, exc.message) from None
    if not lock_user(db, user_id):
        raise no_account()
    try:
        quick = quick_five(
            db, user_id, body.id, scope.subjects[0], topic, secrets.randbits(63), settings
        )
        db.commit()
    except DailyLimitError as exc:
        raise AppError(
            409,
            "daily_limit",
            "There are not enough questions left in today's limit. It resets at midnight.",
            details={"usedToday": exc.used_today, "left": exc.left},
        ) from None
    except NoNewQuestionsError:
        raise AppError(
            409, "no_new_questions", "There are no new questions in this topic right now."
        ) from None
    except IntegrityError:
        db.rollback()
        raise no_account() from None
    return quick


@router.post(
    "/learn/sync",
    dependencies=[LearnRateLimit],
    responses={404: {"description": "The account was deleted (no_account)"}},
)
def sync(body: SyncIn, user: CurrentUser, db: DbSession, settings: AppSettings) -> SyncOut:
    """Save a batch of answers and finishes. Sending the same batch again changes nothing.

    Bank questions are graded here. One bad item never blocks the others: it is
    listed in ``rejected`` with the reason.
    """
    user_id = user.clerk_id
    if not lock_user(db, user_id):
        raise no_account()
    try:
        result = save_batch(db, user_id, body, settings.tz)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise no_account() from None
    return result
