"""Accounts (Clerk ids only) and exam lookups for the researcher."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.auth.deps import AdminUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.models import User
from oplan_api.schemas.admin.exams import AdminExam
from oplan_api.schemas.admin.users import AdminUserList, AdminUserRow, UserFlag
from oplan_api.services.admin.exam_lookup import lookup_exam
from oplan_api.services.admin.users import flag_user, list_users, user_row

router = APIRouter()


@router.get("/users")
def read_users(db: DbSession, test: bool | None = None) -> AdminUserList:
    """Every account, newest first. ``test=true`` lists only RQ3 test accounts."""
    return AdminUserList(items=list_users(db, test))


@router.patch("/users/{clerk_id}")
def update_user(clerk_id: str, flag: UserFlag, admin: AdminUser, db: DbSession) -> AdminUserRow:
    """Mark or unmark an account as an RQ3 test account, and log it."""
    user = db.get(User, clerk_id, with_for_update=True, populate_existing=True)
    if user is None:
        raise AppError(404, "not_found", "We could not find that account.")
    flag_user(db, user, flag.is_test_account, admin.clerk_id)
    db.commit()
    row = user_row(db, clerk_id)
    if row is None:  # deleted in between
        raise AppError(404, "not_found", "We could not find that account.")
    return row


@router.get("/exams/{exam_id}")
def read_exam(exam_id: str, db: DbSession, settings: AppSettings) -> AdminExam:
    """Any user's exam with its numbered questions (which question was number 37?)."""
    found = lookup_exam(db, exam_id, settings.tz)
    if found is None:
        raise AppError(404, "not_found", "We could not find that exam.")
    return found
