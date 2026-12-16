"""Saving questions from the review of your own submitted exam, and listing them.

A save names an exam and an item position, never a bank question id, and an
exam that is missing or belongs to someone else is 404 (``exam_or_404``), so
neither exam ids nor question ids can be probed. Only a done exam's questions
can be saved or unsaved, since only then has the student seen the key.
"""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Path, Query, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.errors import AppError
from oplan_api.models import ExamItem, Subject
from oplan_api.rate_limit import WriteRateLimit
from oplan_api.routers.taking import MAX_POSITION, exam_abandoned, exam_or_404, item_not_found
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.schemas.saved import SavedMark, SavedPage
from oplan_api.services.exam_list import CursorError
from oplan_api.services.progress_report import level_id_of
from oplan_api.services.saved import (
    decode_saved_cursor,
    list_saved,
    save_question,
    unsave_question,
)

router = APIRouter(tags=["saved"])

_ITEM_RESPONSES: dict[int | str, dict[str, str]] = {
    404: {"description": "Not your exam, or no item at that position"},
    409: {"description": "The exam is not submitted (exam_not_done / exam_abandoned)"},
}


def done_item_or_error(db: Session, user_id: str, exam_id: str, index: int) -> ExamItem:
    """Item ``index`` of the user's done exam ``exam_id``: 404 or 409 otherwise."""
    exam = exam_or_404(db, user_id, exam_id)
    if exam.status == "abandoned":
        raise exam_abandoned()
    if exam.status != "done":
        raise AppError(409, "exam_not_done", "Submit this exam before you save its questions.")
    item = db.get(ExamItem, (exam.id, index))
    if item is None:
        raise item_not_found()
    return item


@router.put(
    "/exams/{exam_id}/items/{index}/saved",
    dependencies=[WriteRateLimit],
    responses=_ITEM_RESPONSES,
)
def save_item(
    exam_id: str,
    index: Annotated[int, Path(ge=0, le=MAX_POSITION)],
    user: CurrentUser,
    db: DbSession,
) -> SavedMark:
    """Save question ``index`` (0-based, as in the review) to your saved questions.

    Saving a question that is already saved, from this exam or another, keeps
    the first save and returns its time.
    """
    item = done_item_or_error(db, user.clerk_id, exam_id, index)
    try:
        saved_at = save_question(db, user.clerk_id, item)
        db.commit()
    except IntegrityError:
        # The account (and with it the exam) was deleted while this request ran.
        db.rollback()
        raise AppError(404, "not_found", "We could not find that exam.") from None
    return SavedMark(saved_at=saved_at)


@router.delete(
    "/exams/{exam_id}/items/{index}/saved",
    status_code=204,
    dependencies=[WriteRateLimit],
    responses=_ITEM_RESPONSES,
)
def unsave_item(
    exam_id: str,
    index: Annotated[int, Path(ge=0, le=MAX_POSITION)],
    user: CurrentUser,
    db: DbSession,
) -> Response:
    """Remove question ``index``'s question from your saved questions, wherever it was saved from.

    Removing a question that is not saved does nothing (still 204).
    """
    item = done_item_or_error(db, user.clerk_id, exam_id, index)
    unsave_question(db, user.clerk_id, item.question_id)
    db.commit()
    return Response(status_code=204)


@router.get("/saved")
def read_saved(
    user: CurrentUser,
    db: DbSession,
    level: ExamLevel,
    subject: SubjectSlug | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    cursor: Annotated[str | None, Query(max_length=200)] = None,
) -> SavedPage:
    """Your saved questions of ``level`` (and ``subject``), newest first, in pages."""
    try:
        after = decode_saved_cursor(cursor) if cursor else None
    except CursorError:
        raise AppError(422, "validation", "That page link is not valid.") from None
    level_id = level_id_of(db, level)
    subject_id = None
    if subject is not None:
        subject_id = db.scalar(
            select(Subject.id).where(Subject.level_id == level_id, Subject.slug == subject)
        )
        if subject_id is None:
            raise AppError(422, "validation", "That subject is not part of this level.")
    return list_saved(db, user.clerk_id, level_id, subject_id, limit, after)
