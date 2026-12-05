"""Finding a user's own exam. Someone else's exam is reported exactly like a missing one."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Exam


class ExamNotFoundError(Exception):
    """No exam with that id belongs to the user (or the id is not a UUID at all)."""


def parse_exam_id(raw: str) -> uuid.UUID:
    """The exam id from a URL; a malformed one cannot exist, so it is not found."""
    try:
        return uuid.UUID(raw)
    except ValueError:
        raise ExamNotFoundError(raw) from None


def owned_exam(session: Session, user_id: str, raw_id: str, *, lock: bool = False) -> Exam:
    """The exam ``raw_id`` if ``user_id`` owns it, else ``ExamNotFoundError``.

    With ``lock`` the row is locked (``FOR UPDATE``) until the transaction ends,
    so a progress save and a submit or abandon cannot interleave.
    """
    query = select(Exam).where(Exam.id == parse_exam_id(raw_id), Exam.user_id == user_id)
    if lock:
        query = query.with_for_update().execution_options(populate_existing=True)
    exam = session.scalar(query)
    if exam is None:
        raise ExamNotFoundError(raw_id)
    return exam
