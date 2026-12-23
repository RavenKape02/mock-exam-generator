"""The signed-in user's own account: profile, settings, data download and deletion."""

from __future__ import annotations

import logging
from datetime import timedelta

from fastapi import APIRouter, Response
from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.auth.deps import CurrentUser, is_admin
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.http_client import HttpClient
from oplan_api.models import DeletedUser, Exam, User
from oplan_api.rate_limit import WriteRateLimit
from oplan_api.schemas.me import DeleteAccount, Me, SettingsPatch, UserSettings
from oplan_api.schemas.my_data import MyData
from oplan_api.services.clerk_admin import ClerkAdminError, delete_clerk_user
from oplan_api.services.my_data import build_my_data
from oplan_api.services.timeutil import local_day, utc_now
from oplan_api.services.usage import usage_for

logger = logging.getLogger(__name__)
router = APIRouter(tags=["me"])

# Session tokens last about a minute, so a deleted account's tombstone only
# needs to outlive them; older ones are dropped on the next deletion.
TOMBSTONE_TTL = timedelta(days=1)

# How far ahead an exam date can be: two years.
MAX_EXAM_DATE = timedelta(days=730)

STUDY_ACCOUNT_MESSAGE = (
    "Study accounts can't be deleted here. "
    "Email privacy@oplanaral.tech to leave the study and delete it."
)


def settings_of(user: User) -> UserSettings:
    return UserSettings(
        default_count=user.default_count,
        timer_on_by_default=user.timer_on_by_default,
        exam_date=user.exam_date,
        buzz=user.buzz,
    )


def done_exam_count(db: Session, user_id: str) -> int:
    """Submitted exams only; in-progress and abandoned ones do not count."""
    return (
        db.scalar(
            select(func.count())
            .select_from(Exam)
            .where(Exam.user_id == user_id, Exam.status == "done")
        )
        or 0
    )


@router.get("/me")
def read_me(user: CurrentUser, db: DbSession, settings: AppSettings) -> Me:
    """Role, test-account flag, settings, today's usage and the number of finished exams."""
    return Me(
        role="admin" if is_admin(user.clerk_id, settings) else "student",
        is_test_account=user.is_test_account,
        settings=settings_of(user),
        usage=usage_for(db, user.clerk_id, settings),
        exam_count=done_exam_count(db, user.clerk_id),
    )


@router.patch("/me/settings", dependencies=[WriteRateLimit])
def update_settings(
    changes: SettingsPatch, user: CurrentUser, db: DbSession, settings: AppSettings
) -> UserSettings:
    """Change the new-exam defaults, the exam date or the vibration. Only what is sent changes."""
    if changes.exam_date is not None:
        today = local_day(utc_now(), settings.tz)
        if not today <= changes.exam_date <= today + MAX_EXAM_DATE:
            raise AppError(422, "validation", "Pick a date from today to two years from now.")
    for name in changes.model_fields_set:
        setattr(user, name, getattr(changes, name))
    db.commit()
    return settings_of(user)


@router.get("/me/export")
def export_me(
    response: Response, user: CurrentUser, db: DbSession, settings: AppSettings
) -> MyData:
    """What the server stores about you, as a JSON file to keep ("Download my data").

    Only your own rows, and no question text or right answers: questions are named
    by id, and an exam's answers appear once it is submitted. The file name carries
    the Philippine date. It is personal data, so nothing may cache it.
    """
    now = utc_now()
    filename = f"oplan-aral-my-data-{local_day(now, settings.tz).isoformat()}.json"
    response.headers["Content-Disposition"] = f'attachment; filename="{filename}"'
    response.headers["Cache-Control"] = "no-store"
    return build_my_data(db, user, settings.tz, now)


@router.delete(
    "/me",
    status_code=204,
    responses={403: {"description": "Study account"}, 502: {"description": "Clerk failed"}},
)
def delete_me(
    _confirm: DeleteAccount,
    user: CurrentUser,
    db: DbSession,
    settings: AppSettings,
    http: HttpClient,
) -> Response:
    """Delete the account: every row of this user here, then the user at Clerk.

    A study account is refused (403 ``study_account``) before anything is written, so a
    participant cannot wipe their study data by mistake. They ask by email instead; an admin
    unmarks the account and the student then deletes it here. The mark is read again with the
    row locked, as the admin route does, so one set at the same moment still counts.

    The rows go first (cascading to exams, answers, results, seen questions,
    usage and question reports) but are only committed once Clerk confirms. If Clerk fails,
    nothing is deleted and the answer is 502 ``clerk_failed``. A tombstone
    written in the same transaction stops the account's still-valid session
    tokens from re-creating the user (``current_user``).
    """
    user_id = user.clerk_id
    locked = db.get(User, user_id, with_for_update=True, populate_existing=True)
    # No row: another request just deleted it, and deleting again does no harm.
    if locked is not None and locked.is_test_account:
        raise AppError(403, "study_account", STUDY_ACCOUNT_MESSAGE)
    db.execute(delete(User).where(User.clerk_id == user_id))
    db.execute(delete(DeletedUser).where(DeletedUser.deleted_at < func.now() - TOMBSTONE_TTL))
    db.execute(insert(DeletedUser).values(clerk_id=user_id).on_conflict_do_nothing())
    db.flush()
    try:
        delete_clerk_user(
            http,
            settings.clerk_secret_key.get_secret_value() if settings.clerk_secret_key else None,
            user_id,
        )
    except ClerkAdminError as exc:
        db.rollback()
        logger.warning("account deletion rolled back: %s", exc)
        raise AppError(
            502,
            "clerk_failed",
            "We could not delete your account right now. Nothing was deleted; please try again.",
        ) from None
    db.commit()
    return Response(status_code=204)
