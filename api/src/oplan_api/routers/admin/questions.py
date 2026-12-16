"""The admin question bank and ready pool: list, detail, edit, remove and restore."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from oplan_api.auth.deps import AdminUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.schemas.admin.questions import (
    AdminQuestion,
    AdminQuestionDetail,
    AdminQuestionPage,
    Outcome,
    QuestionEdit,
    QuestionKind,
    QuestionSource,
    QuestionStatus,
    RemoveQuestion,
)
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.services.admin.question_detail import load_question_detail
from oplan_api.services.admin.question_edit import (
    UnknownTopicError,
    edit_question,
    locked_question,
)
from oplan_api.services.admin.question_list import (
    CursorError,
    QuestionFilter,
    decode_cursor,
    list_questions,
)
from oplan_api.services.admin.question_remove import (
    NotRemovedError,
    remove_question,
    restore_question,
)
from oplan_api.services.admin.question_view import load_admin_questions

router = APIRouter()


def question_filter(
    source: QuestionSource = "bank",
    level: ExamLevel | None = None,
    subject: SubjectSlug | None = None,
    topic: Annotated[str | None, Query(max_length=100)] = None,
    kind: QuestionKind | None = None,
    outcome: Outcome | None = None,
    status: QuestionStatus | None = None,
    figure: bool | None = None,
    passage: bool | None = None,
    explanation: bool | None = None,
    q: Annotated[str | None, Query(max_length=200)] = None,
) -> QuestionFilter:
    """The list's query parameters. ``kind`` and ``outcome`` only match pool rows.

    ``explanation`` is true for questions that have one and false for those still missing one.
    """
    return QuestionFilter(
        source=source,
        level=level,
        subject=subject,
        topic=topic,
        kind=kind,
        outcome=outcome,
        status=status,
        figure=figure,
        passage=passage,
        explanation=explanation,
        q=q,
    )


@router.get("/questions")
def read_questions(
    db: DbSession,
    settings: AppSettings,
    filters: Annotated[QuestionFilter, Depends(question_filter)],
    cursor: Annotated[str | None, Query(max_length=400)] = None,
    after: Annotated[str | None, Query(max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> AdminQuestionPage:
    """Bank or pool questions matching the filters, ordered by id, one page at a time.

    ``cursor`` is the opaque link to the next page; ``after`` is a plain question id to start
    after (the edit page's "Save and next" queue). Only one of the two may be sent.
    """
    if cursor is not None and after is not None:
        raise AppError(422, "validation", "Send a cursor or an id to start after, not both.")
    try:
        start = decode_cursor(cursor) if cursor is not None else after
    except CursorError:
        raise AppError(422, "validation", "That page link is not valid.") from None
    return list_questions(db, filters, limit, settings.figures_base_url, start)


def question_not_found() -> AppError:
    return AppError(404, "not_found", "We could not find that question.")


@router.get("/questions/{question_id}")
def read_question(question_id: str, db: DbSession, settings: AppSettings) -> AdminQuestionDetail:
    """One question with its passage, exam use, batch check and how students answered it
    (flagged and removed included)."""
    detail = load_question_detail(
        db, question_id, settings.figures_base_url, settings.admin_clerk_ids
    )
    if detail is None:
        raise question_not_found()
    return detail


def admin_question(db: DbSession, question_id: str, figures_base_url: str) -> AdminQuestion:
    found = load_admin_questions(db, [question_id], figures_base_url)
    if not found:
        raise question_not_found()
    return found[0]


@router.patch("/questions/{question_id}")
def update_question(
    question_id: str,
    edit: QuestionEdit,
    admin: AdminUser,
    db: DbSession,
    settings: AppSettings,
) -> AdminQuestion:
    """Replace a question's topic, stem, options, key and explanation, and log the change.

    Sending the question unchanged is a no-op: no ``editedAt`` and no log entry.
    """
    question = locked_question(db, question_id)
    if question is None:
        raise question_not_found()
    try:
        edit_question(db, question, edit, admin.clerk_id)
    except UnknownTopicError:
        raise AppError(
            422,
            "validation",
            "That topic is not part of this question's subject.",
            details={
                "errors": [{"loc": ["body", "topic"], "msg": "unknown topic", "type": "topic"}]
            },
        ) from None
    db.commit()
    return admin_question(db, question_id, settings.figures_base_url)


@router.delete("/questions/{question_id}", status_code=204)
def delete_question(
    question_id: str,
    admin: AdminUser,
    db: DbSession,
    body: RemoveQuestion | None = None,
) -> Response:
    """Soft delete: the question is never served again, but past exams and reviews keep it.

    Removing a question that is already removed changes nothing.
    """
    question = locked_question(db, question_id)
    if question is None:
        raise question_not_found()
    remove_question(db, question, body.reason if body else None, admin.clerk_id)
    db.commit()
    return Response(status_code=204)


@router.post("/questions/{question_id}/restore")
def restore(
    question_id: str, admin: AdminUser, db: DbSession, settings: AppSettings
) -> AdminQuestion:
    """Undo a removal; the question gets back the status it had. 409 if it is not removed."""
    question = locked_question(db, question_id)
    if question is None:
        raise question_not_found()
    try:
        restore_question(db, question, admin.clerk_id)
    except NotRemovedError:
        raise AppError(409, "not_removed", "This question is not removed.") from None
    db.commit()
    return admin_question(db, question_id, settings.figures_base_url)
