"""Users (a Clerk id and settings, nothing personal) and their daily usage."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    SmallInteger,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base

# Questions per subject a student can pick (also the allowed default).
QUESTION_COUNTS = (10, 20, 30, 40, 50, 60)
QUESTION_COUNTS_SQL = ", ".join(str(n) for n in QUESTION_COUNTS)


class User(Base):
    """A student or admin, known only by their Clerk user id (RA 10173)."""

    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("clerk_id ~ '^user_[A-Za-z0-9]+$'", name="clerk_id"),
        CheckConstraint(f"default_count IN ({QUESTION_COUNTS_SQL})", name="default_count"),
        # The admin account list pages newest sign-ups first (migration 0023).
        Index("users_created_idx", text("created_at DESC"), text("clerk_id DESC")),
    )

    clerk_id: Mapped[str] = mapped_column(Text, primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    last_active_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    default_count: Mapped[int] = mapped_column(SmallInteger, server_default=text("60"))
    timer_on_by_default: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    # When the student takes the real exam; NULL until they say. Learn's study plan uses it.
    exam_date: Mapped[date | None] = mapped_column(Date)
    # Whether Learn may give a tiny vibration on a tap (Android only).
    buzz: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    # RQ3 accounts made by the researcher.
    is_test_account: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))


class DeletedUser(Base):
    """A deleted account's Clerk id, kept for a day so its unexpired tokens are refused."""

    __tablename__ = "deleted_users"

    clerk_id: Mapped[str] = mapped_column(Text, primary_key=True)
    deleted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class UsageDay(Base):
    """Questions charged to a user on one Asia/Manila calendar day."""

    __tablename__ = "usage_days"
    __table_args__ = (CheckConstraint("questions >= 0", name="questions"),)

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    day: Mapped[date] = mapped_column(Date, primary_key=True)
    questions: Mapped[int] = mapped_column(Integer)
