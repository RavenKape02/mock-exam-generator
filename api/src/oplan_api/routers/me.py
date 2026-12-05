"""The signed-in user's own account: profile, settings and deletion."""

from __future__ import annotations

from fastapi import APIRouter
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.auth.deps import CurrentUser, is_admin
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.models import Exam, User
from oplan_api.schemas.me import Me, SettingsPatch, UserSettings
from oplan_api.services.usage import usage_for

router = APIRouter(tags=["me"])


def settings_of(user: User) -> UserSettings:
    return UserSettings(
        default_count=user.default_count, timer_on_by_default=user.timer_on_by_default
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


@router.patch("/me/settings")
def update_settings(changes: SettingsPatch, user: CurrentUser, db: DbSession) -> UserSettings:
    """Change the default question count and/or whether the timer starts on."""
    for name in changes.model_fields_set:
        setattr(user, name, getattr(changes, name))
    db.commit()
    return settings_of(user)
