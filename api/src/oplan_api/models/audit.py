"""The admin audit log."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import BigInteger, DateTime, Identity, Index, Text, func, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base


class AuditLog(Base):
    """One admin action, with the target's state before and after.

    ``actor_id`` is the admin's Clerk id, with no foreign key: the log outlives
    accounts. ``action`` is e.g. 'question.edit', 'question.remove',
    'question.restore', 'item.label' or 'user.flag'.
    """

    __tablename__ = "audit_log"
    __table_args__ = (
        Index("audit_log_target_idx", "target_type", "target_id", text("created_at DESC")),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=True), primary_key=True)
    actor_id: Mapped[str] = mapped_column(Text)
    action: Mapped[str] = mapped_column(Text)
    target_type: Mapped[str] = mapped_column(Text)
    target_id: Mapped[str] = mapped_column(Text)
    before: Mapped[dict[str, Any] | None] = mapped_column(JSONB)
    after: Mapped[dict[str, Any] | None] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
