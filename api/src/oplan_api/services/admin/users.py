"""The admin account list (paged, newest first) and the RQ3 test-account flag.

The list pages with a keyset on ``(created_at, clerk_id)``, newest first, which
``users_created_idx`` (migration 0023) serves. The cursor is opaque to the
client: the last row's ``created_at`` and Clerk id, base64url-encoded, the same
way as ``services/exam_list.py``.
"""

from __future__ import annotations

import base64
import binascii
from collections.abc import Collection
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import ColumnElement, ScalarSelect, Select, func, select, tuple_
from sqlalchemy.orm import Session

from oplan_api.models import Exam, User
from oplan_api.schemas.admin.users import AdminUserPage, AdminUserRow
from oplan_api.services.admin.audit import write_audit
from oplan_api.services.admin.question_list import like_pattern


class UserCursorError(ValueError):
    """The cursor was not made by ``encode_user_cursor``."""


@dataclass(frozen=True, slots=True)
class UserCursor:
    created_at: datetime
    clerk_id: str


def encode_user_cursor(row: AdminUserRow) -> str:
    raw = f"{row.created_at.isoformat()}|{row.clerk_id}".encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def decode_user_cursor(value: str) -> UserCursor:
    try:
        raw = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4)).decode()
        stamp, _, clerk_id = raw.partition("|")
        created_at = datetime.fromisoformat(stamp)
    except binascii.Error, UnicodeDecodeError, ValueError:
        raise UserCursorError("bad cursor") from None
    if created_at.tzinfo is None or not clerk_id:
        raise UserCursorError("bad cursor")
    return UserCursor(created_at=created_at, clerk_id=clerk_id)


@dataclass(frozen=True, slots=True)
class UserFilter:
    """``test``: only test accounts (True), only the others (False) or all (None).

    ``q`` matches part of the Clerk id, ignoring case.
    """

    test: bool | None = None
    q: str | None = None


def _done_count() -> ScalarSelect[int]:
    """Submitted exams of the outer query's user (uses ``exams_user_idx``, per row)."""
    return (
        select(func.count())
        .select_from(Exam)
        .where(Exam.user_id == User.clerk_id, Exam.status == "done")
        .correlate(User)
        .scalar_subquery()
    )


def _rows_query() -> Select[User, int]:
    return select(User, _done_count())


def _filter_clauses(filters: UserFilter) -> list[ColumnElement[bool]]:
    clauses: list[ColumnElement[bool]] = []
    if filters.test is not None:
        clauses.append(User.is_test_account.is_(filters.test))
    q = filters.q.strip() if filters.q else ""
    if q:
        clauses.append(User.clerk_id.ilike(like_pattern(q), escape="\\"))
    return clauses


def _row(user: User, exam_count: int, admin_ids: Collection[str]) -> AdminUserRow:
    return AdminUserRow(
        clerk_id=user.clerk_id,
        created_at=user.created_at,
        last_active_at=user.last_active_at,
        is_test_account=user.is_test_account,
        is_admin=user.clerk_id in admin_ids,
        exam_count=exam_count,
    )


def list_users(
    session: Session,
    filters: UserFilter,
    limit: int,
    admin_ids: Collection[str],
    cursor: UserCursor | None = None,
) -> AdminUserPage:
    """Up to ``limit`` accounts after ``cursor``, newest first, the total and the next cursor."""
    clauses = _filter_clauses(filters)
    total = session.scalar(select(func.count()).select_from(User).where(*clauses)) or 0
    query = _rows_query().where(*clauses)
    if cursor is not None:
        query = query.where(
            tuple_(User.created_at, User.clerk_id) < tuple_(cursor.created_at, cursor.clerk_id)
        )
    query = query.order_by(User.created_at.desc(), User.clerk_id.desc()).limit(limit + 1)
    rows = [_row(user, count, admin_ids) for user, count in session.execute(query)]
    items = rows[:limit]
    next_cursor = encode_user_cursor(items[-1]) if len(rows) > limit else None
    return AdminUserPage(items=items, total=total, next_cursor=next_cursor)


def user_row(session: Session, clerk_id: str, admin_ids: Collection[str]) -> AdminUserRow | None:
    """One account as the list shows it, or None."""
    found = session.execute(_rows_query().where(User.clerk_id == clerk_id)).one_or_none()
    if found is None:
        return None
    user, exam_count = found
    return _row(user, exam_count, admin_ids)


def flag_user(session: Session, user: User, is_test_account: bool, actor_id: str) -> None:
    """Set the test-account flag and log it; setting the same value again logs nothing."""
    if user.is_test_account == is_test_account:
        return
    before = {"isTestAccount": user.is_test_account}
    user.is_test_account = is_test_account
    session.flush()
    write_audit(
        session,
        actor_id=actor_id,
        action="user.flag",
        target_type="user",
        target_id=user.clerk_id,
        before=before,
        after={"isTestAccount": is_test_account},
    )
