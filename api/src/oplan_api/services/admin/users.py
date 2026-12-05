"""The admin account list and the RQ3 test-account flag."""

from __future__ import annotations

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, User
from oplan_api.schemas.admin.users import AdminUserRow
from oplan_api.services.admin.audit import write_audit


def _rows_query() -> Select[tuple[User, int]]:
    done = func.count(Exam.id).filter(Exam.status == "done")
    return (
        select(User, done)
        .outerjoin(Exam, Exam.user_id == User.clerk_id)
        .group_by(User.clerk_id)
        .order_by(User.created_at.desc(), User.clerk_id)
    )


def _row(user: User, exam_count: int) -> AdminUserRow:
    return AdminUserRow(
        clerk_id=user.clerk_id,
        created_at=user.created_at,
        last_active_at=user.last_active_at,
        is_test_account=user.is_test_account,
        exam_count=exam_count,
    )


def list_users(session: Session, test: bool | None = None) -> list[AdminUserRow]:
    """Every account, newest first; ``test`` keeps only test (or only other) accounts."""
    query = _rows_query()
    if test is not None:
        query = query.where(User.is_test_account.is_(test))
    return [_row(user, count) for user, count in session.execute(query)]


def user_row(session: Session, clerk_id: str) -> AdminUserRow | None:
    found = session.execute(_rows_query().where(User.clerk_id == clerk_id)).one_or_none()
    return _row(*found) if found is not None else None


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
