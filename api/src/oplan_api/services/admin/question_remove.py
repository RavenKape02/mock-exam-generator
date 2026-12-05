"""Soft delete and restore. Questions are never hard-deleted, so past exams keep loading.

A removed question goes back to the status it had before (a flagged generated
question stays flagged and is never served), read from its latest
``question.remove`` audit entry.
"""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import AuditLog, GenerationItem, Question
from oplan_api.services.admin.audit import write_audit
from oplan_api.services.timeutil import utc_now

RESTORABLE = ("active", "inactive", "flagged")


class NotRemovedError(Exception):
    """Only a removed question can be restored."""


def remove_question(
    session: Session, question: Question, reason: str | None, actor_id: str
) -> bool:
    """Mark a locked question removed. Returns False when it already was."""
    if question.status == "removed":
        return False
    before = {"status": question.status}
    question.status = "removed"
    question.removed_at = question.updated_at = utc_now()
    session.flush()
    write_audit(
        session,
        actor_id=actor_id,
        action="question.remove",
        target_type="question",
        target_id=question.id,
        before=before,
        after={"status": "removed", "reason": reason or None},
    )
    return True


def status_before_removal(session: Session, question: Question) -> str:
    """The status a removed question had, from the audit log.

    Without a usable entry: a generated question LLM 2 disagreed with is
    ``flagged``, one the loader rejected is ``inactive``, anything else ``active``.
    """
    before = session.scalar(
        select(AuditLog.before)
        .where(
            AuditLog.target_type == "question",
            AuditLog.target_id == question.id,
            AuditLog.action == "question.remove",
        )
        .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
        .limit(1)
    )
    status = before.get("status") if isinstance(before, dict) else None
    if status in RESTORABLE:
        return status
    agreed = session.scalar(
        select(GenerationItem.agreed).where(GenerationItem.question_id == question.id)
    )
    if agreed is False:
        return "flagged"
    return "inactive" if question.inactive_reason else "active"


def restore_question(session: Session, question: Question, actor_id: str) -> None:
    """Put a locked, removed question back; ``NotRemovedError`` if it is not removed."""
    if question.status != "removed":
        raise NotRemovedError(question.id)
    status = status_before_removal(session, question)
    question.status = status
    question.removed_at = None
    question.updated_at = utc_now()
    session.flush()
    write_audit(
        session,
        actor_id=actor_id,
        action="question.restore",
        target_type="question",
        target_id=question.id,
        before={"status": "removed"},
        after={"status": status},
    )
