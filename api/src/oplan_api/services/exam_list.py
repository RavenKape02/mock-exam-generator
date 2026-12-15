"""A user's exams, newest first, one keyset page at a time.

The cursor is opaque to the client: the last row's ``created_at`` and ``id``,
base64url-encoded. Abandoned exams are never listed.
"""

from __future__ import annotations

import base64
import binascii
import uuid
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select, tuple_
from sqlalchemy.orm import Session

from oplan_api.models import Exam, Level


class CursorError(ValueError):
    """The cursor was not made by ``encode_cursor``."""


@dataclass(frozen=True, slots=True)
class Cursor:
    created_at: datetime
    exam_id: uuid.UUID


def encode_cursor(exam: Exam) -> str:
    raw = f"{exam.created_at.isoformat()}|{exam.id}".encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def decode_cursor(value: str) -> Cursor:
    try:
        raw = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4)).decode()
        stamp, _, exam_id = raw.partition("|")
        created_at = datetime.fromisoformat(stamp)
        cursor = Cursor(created_at=created_at, exam_id=uuid.UUID(exam_id))
    except binascii.Error, UnicodeDecodeError, ValueError:
        raise CursorError("bad cursor") from None
    if created_at.tzinfo is None:
        raise CursorError("bad cursor")
    return cursor


@dataclass(frozen=True, slots=True)
class ExamFilter:
    """``status`` uses the database spelling (``in_progress`` or ``done``)."""

    status: str | None = None
    type: str | None = None
    level: str | None = None
    mode: str | None = None


def list_exams(
    session: Session,
    user_id: str,
    filters: ExamFilter,
    limit: int,
    cursor: Cursor | None = None,
) -> tuple[list[Exam], str | None]:
    """Up to ``limit`` exams after ``cursor``, and the cursor of the next page (or None)."""
    query = select(Exam).where(Exam.user_id == user_id)
    if filters.status is not None:
        query = query.where(Exam.status == filters.status)
    else:
        query = query.where(Exam.status != "abandoned")
    if filters.type is not None:
        query = query.where(Exam.type == filters.type)
    if filters.mode is not None:
        query = query.where(Exam.mode == filters.mode)
    if filters.level is not None:
        query = query.join(Level, Level.id == Exam.level_id).where(Level.slug == filters.level)
    if cursor is not None:
        query = query.where(
            tuple_(Exam.created_at, Exam.id) < tuple_(cursor.created_at, cursor.exam_id)
        )
    query = query.order_by(Exam.created_at.desc(), Exam.id.desc()).limit(limit + 1)
    exams = list(session.scalars(query))
    if len(exams) <= limit:
        return exams, None
    page = exams[:limit]
    return page, encode_cursor(page[-1])
