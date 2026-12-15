"""Saved questions: saving and unsaving a reviewed question, and the saved list.

A student saves a question from the review of their own done exam. One row per
student and question (``saved_questions``), so saving it again from another
exam keeps the first row and its exam item. The list pages newest first on a
``(created_at, question_id)`` keyset; the cursor is opaque to the client, like
the exam list's.
"""

from __future__ import annotations

import base64
import binascii
from collections.abc import Collection
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import delete, func, select, tuple_
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.models import ExamItem, Figure, Question, SavedQuestion, Subject, Topic
from oplan_api.schemas.saved import SavedPage
from oplan_api.schemas.saved import SavedQuestion as SavedQuestionOut
from oplan_api.services.exam_list import CursorError
from oplan_api.services.text import snippet

# A save races an unsave of the same question at most this many times in a row.
SAVE_ATTEMPTS = 3


@dataclass(frozen=True, slots=True)
class SavedCursor:
    created_at: datetime
    question_id: str


def encode_saved_cursor(created_at: datetime, question_id: str) -> str:
    raw = f"{created_at.isoformat()}|{question_id}".encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def decode_saved_cursor(value: str) -> SavedCursor:
    """The cursor ``encode_saved_cursor`` made; ``CursorError`` for anything else."""
    try:
        raw = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4)).decode()
        stamp, sep, question_id = raw.partition("|")
        created_at = datetime.fromisoformat(stamp)
    except binascii.Error, UnicodeDecodeError, ValueError:
        raise CursorError("bad cursor") from None
    if not sep or not question_id or created_at.tzinfo is None:
        raise CursorError("bad cursor")
    return SavedCursor(created_at=created_at, question_id=question_id)


def save_question(session: Session, user_id: str, item: ExamItem) -> datetime:
    """Save ``item``'s question for ``user_id`` and return when it was first saved.

    One ``INSERT .. ON CONFLICT DO NOTHING``: an existing row (from this exam or
    another) is kept as it is. Two saves at once make one row. If an unsave
    deletes the row between the insert and the read, the insert runs again.
    """
    for _ in range(SAVE_ATTEMPTS):
        saved_at = session.scalar(
            insert(SavedQuestion)
            .values(
                user_id=user_id,
                question_id=item.question_id,
                exam_id=item.exam_id,
                position=item.position,
            )
            .on_conflict_do_nothing(index_elements=["user_id", "question_id"])
            .returning(SavedQuestion.created_at)
        )
        if saved_at is None:
            saved_at = session.scalar(
                select(SavedQuestion.created_at).where(
                    SavedQuestion.user_id == user_id,
                    SavedQuestion.question_id == item.question_id,
                )
            )
        if saved_at is not None:
            return saved_at
    raise RuntimeError("the saved question kept disappearing")  # pragma: no cover


def unsave_question(session: Session, user_id: str, question_id: str) -> None:
    """Remove ``question_id`` from the user's saved questions (nothing to do if it is not saved)."""
    session.execute(
        delete(SavedQuestion).where(
            SavedQuestion.user_id == user_id, SavedQuestion.question_id == question_id
        )
    )


def saved_ids(session: Session, user_id: str, question_ids: Collection[str]) -> set[str]:
    """Which of ``question_ids`` the user has saved (from any exam)."""
    if not question_ids:
        return set()
    return set(
        session.scalars(
            select(SavedQuestion.question_id).where(
                SavedQuestion.user_id == user_id,
                SavedQuestion.question_id.in_(list(question_ids)),
            )
        )
    )


def saved_count(session: Session, user_id: str, level_id: int) -> int:
    """How many questions of the level the user has saved."""
    return (
        session.scalar(
            select(func.count())
            .select_from(SavedQuestion)
            .join(
                ExamItem,
                (ExamItem.exam_id == SavedQuestion.exam_id)
                & (ExamItem.position == SavedQuestion.position),
            )
            .join(Subject, Subject.id == ExamItem.subject_id)
            .where(SavedQuestion.user_id == user_id, Subject.level_id == level_id)
        )
        or 0
    )


def list_saved(
    session: Session,
    user_id: str,
    level_id: int,
    subject_id: int | None,
    limit: int,
    cursor: SavedCursor | None = None,
) -> SavedPage:
    """Up to ``limit`` saved questions of the level (and subject) after ``cursor``, newest first.

    Every row's exam is the user's own: the rows cascade from both the account
    and the exam item. ``hasFigure`` is true only for a figure the review can
    show (an uploaded one).
    """
    query = (
        select(
            SavedQuestion.exam_id,
            SavedQuestion.position,
            SavedQuestion.question_id,
            SavedQuestion.created_at,
            ExamItem.number,
            Subject.slug,
            Topic.slug,
            Question.stem,
            Figure.uploaded_at.is_not(None),
        )
        .join(
            ExamItem,
            (ExamItem.exam_id == SavedQuestion.exam_id)
            & (ExamItem.position == SavedQuestion.position),
        )
        .join(Subject, Subject.id == ExamItem.subject_id)
        .join(Topic, Topic.id == ExamItem.topic_id)
        .join(Question, Question.id == SavedQuestion.question_id)
        .outerjoin(Figure, Figure.id == Question.figure_id)
        .where(SavedQuestion.user_id == user_id, Subject.level_id == level_id)
    )
    if subject_id is not None:
        query = query.where(Subject.id == subject_id)
    if cursor is not None:
        query = query.where(
            tuple_(SavedQuestion.created_at, SavedQuestion.question_id)
            < tuple_(cursor.created_at, cursor.question_id)
        )
    newest_first = (SavedQuestion.created_at.desc(), SavedQuestion.question_id.desc())
    rows = session.execute(query.order_by(*newest_first).limit(limit + 1)).all()
    page = rows[:limit]
    # The last row's created_at and question_id (columns 3 and 2).
    next_cursor = encode_saved_cursor(page[-1][3], page[-1][2]) if len(rows) > limit else None
    return SavedPage(
        items=[
            SavedQuestionOut(
                exam_id=exam_id,
                index=position,
                n=number,
                subject=subject,
                topic=topic,
                stem=snippet(stem),
                has_figure=bool(has_figure),
                saved_at=created_at,
            )
            for (
                exam_id,
                position,
                _question_id,
                created_at,
                number,
                subject,
                topic,
                stem,
                has_figure,
            ) in page
        ],
        next_cursor=next_cursor,
    )
