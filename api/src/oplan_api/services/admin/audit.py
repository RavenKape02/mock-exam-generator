"""Writing and reading the admin audit log.

Every admin change leaves an entry (``question.edit``, ``question.remove``,
``question.restore``, ``item.label``, ``user.flag``) in the same transaction
as the change itself, so a change is never saved without its trace.
"""

from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import AuditLog
from oplan_api.schemas.admin.audit import AuditEntry

# The detail page shows the latest entries; older ones stay in the table.
AUDIT_PAGE = 50


def write_audit(
    session: Session,
    *,
    actor_id: str,
    action: str,
    target_type: str,
    target_id: str,
    before: dict[str, Any] | None,
    after: dict[str, Any] | None,
) -> None:
    session.add(
        AuditLog(
            actor_id=actor_id,
            action=action,
            target_type=target_type,
            target_id=target_id,
            before=before,
            after=after,
        )
    )
    session.flush()


def audit_entries(
    session: Session, target_type: str, target_id: str, limit: int = AUDIT_PAGE
) -> list[AuditEntry]:
    """The latest entries for one target, newest first."""
    rows = session.scalars(
        select(AuditLog)
        .where(AuditLog.target_type == target_type, AuditLog.target_id == target_id)
        .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
        .limit(limit)
    )
    return [AuditEntry.model_validate(row) for row in rows]
