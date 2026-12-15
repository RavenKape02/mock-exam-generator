"""Accounts (Clerk ids only) and exam lookups for the researcher."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Query

from oplan_api.auth.deps import AdminUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.models import User
from oplan_api.schemas.admin.exams import AdminExam
from oplan_api.schemas.admin.users import AdminUserPage, AdminUserRow, UserFlag
from oplan_api.schemas.exam_record import ExamList
from oplan_api.services.admin.exam_lookup import lookup_exam
from oplan_api.services.admin.users import (
    UserCursorError,
    UserFilter,
    decode_user_cursor,
    flag_user,
    list_users,
    user_row,
)
from oplan_api.services.exam_list import CursorError, ExamFilter, decode_cursor, list_exams
from oplan_api.services.records import exam_records

router = APIRouter()

BAD_PAGE_LINK = "That page link is not valid."
NO_ACCOUNT = "We could not find that account."


@router.get("/users")
def read_users(
    db: DbSession,
    settings: AppSettings,
    test: bool | None = None,
    q: Annotated[str | None, Query(max_length=64)] = None,
    cursor: Annotated[str | None, Query(max_length=400)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> AdminUserPage:
    """Accounts, newest first, in pages.

    ``test=true`` lists only RQ3 test accounts and ``test=false`` only the others;
    ``q`` is part of a Clerk id. Admin accounts are listed too, marked ``isAdmin``.
    """
    try:
        after = decode_user_cursor(cursor) if cursor else None
    except UserCursorError:
        raise AppError(422, "validation", BAD_PAGE_LINK) from None
    filters = UserFilter(test=test, q=q)
    return list_users(db, filters, limit, settings.admin_clerk_ids, after)


@router.get("/users/{clerk_id}")
def read_user(clerk_id: str, db: DbSession, settings: AppSettings) -> AdminUserRow:
    """One account as the list shows it."""
    row = user_row(db, clerk_id, settings.admin_clerk_ids)
    if row is None:
        raise AppError(404, "not_found", NO_ACCOUNT)
    return row


@router.get("/users/{clerk_id}/exams")
def read_user_exams(
    clerk_id: str,
    db: DbSession,
    settings: AppSettings,
    cursor: Annotated[str | None, Query(max_length=200)] = None,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
) -> ExamList:
    """One account's exams, newest first, in pages, as the student's history shows them.

    In-progress and done exams of both modes are listed; abandoned exams never are.
    """
    if db.get(User, clerk_id) is None:
        raise AppError(404, "not_found", NO_ACCOUNT)
    try:
        after = decode_cursor(cursor) if cursor else None
    except CursorError:
        raise AppError(422, "validation", BAD_PAGE_LINK) from None
    exams, next_cursor = list_exams(db, clerk_id, ExamFilter(), limit, after)
    return ExamList(items=exam_records(db, exams, settings.tz), next_cursor=next_cursor)


@router.patch("/users/{clerk_id}")
def update_user(
    clerk_id: str, flag: UserFlag, admin: AdminUser, db: DbSession, settings: AppSettings
) -> AdminUserRow:
    """Mark or unmark an account as an RQ3 test account, and log it."""
    user = db.get(User, clerk_id, with_for_update=True, populate_existing=True)
    if user is None:
        raise AppError(404, "not_found", NO_ACCOUNT)
    flag_user(db, user, flag.is_test_account, admin.clerk_id)
    db.commit()
    row = user_row(db, clerk_id, settings.admin_clerk_ids)
    if row is None:  # deleted in between
        raise AppError(404, "not_found", NO_ACCOUNT)
    return row


@router.get("/exams/{exam_id}")
def read_exam(exam_id: str, db: DbSession, settings: AppSettings) -> AdminExam:
    """Any user's exam with its numbered questions (which question was number 37?)."""
    found = lookup_exam(db, exam_id, settings.tz)
    if found is None:
        raise AppError(404, "not_found", "We could not find that exam.")
    return found
