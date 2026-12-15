"""The admin question list: filters, a total and keyset paging on the question id.

The cursor is opaque to the client: the last id on the page, base64url-encoded.
"""

from __future__ import annotations

import base64
import binascii
from dataclasses import dataclass

from sqlalchemy import ColumnElement, Select, func, or_, select
from sqlalchemy.orm import Session

from oplan_api.models import GenerationItem, Level, Question, Subject, Topic
from oplan_api.schemas.admin.questions import AdminQuestionPage
from oplan_api.services.admin.question_view import admin_question_select, to_admin_question


class CursorError(ValueError):
    """The cursor was not made by ``encode_cursor``."""


def encode_cursor(question_id: str) -> str:
    return base64.urlsafe_b64encode(question_id.encode()).decode().rstrip("=")


def decode_cursor(value: str) -> str:
    try:
        question_id = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4)).decode()
    except binascii.Error, UnicodeDecodeError, ValueError:
        raise CursorError("bad cursor") from None
    if not question_id:
        raise CursorError("bad cursor")
    return question_id


@dataclass(frozen=True, slots=True)
class QuestionFilter:
    """What the list is narrowed to. ``None`` means "any"."""

    source: str = "bank"  # 'bank' | 'pool'
    level: str | None = None
    subject: str | None = None
    topic: str | None = None
    kind: str | None = None  # 'new' | 'variant' (pool only)
    outcome: str | None = None  # 'agreed' | 'replaced' (pool only)
    status: str | None = None
    figure: bool | None = None
    passage: bool | None = None
    explanation: bool | None = None  # True: has one; False: missing
    q: str | None = None  # words in the stem, or part of the id


def _like_pattern(text: str) -> str:
    """``%text%`` with LIKE's wildcards in ``text`` escaped."""
    escaped = text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def filter_clauses(filters: QuestionFilter) -> list[ColumnElement[bool]]:
    origin = "generated" if filters.source == "pool" else "bank"
    clauses: list[ColumnElement[bool]] = [Question.origin == origin]
    if filters.level is not None:
        clauses.append(Level.slug == filters.level)
    if filters.subject is not None:
        clauses.append(Subject.slug == filters.subject)
    if filters.topic is not None:
        clauses.append(Topic.slug == filters.topic)
    if filters.kind is not None:
        clauses.append(GenerationItem.kind == filters.kind)
    if filters.outcome is not None:
        clauses.append(GenerationItem.agreed.is_(filters.outcome == "agreed"))
    if filters.status is not None:
        clauses.append(Question.status == filters.status)
    if filters.figure is not None:
        has = Question.figure_id.is_not(None)
        clauses.append(has if filters.figure else ~has)
    if filters.passage is not None:
        has = Question.passage_id.is_not(None)
        clauses.append(has if filters.passage else ~has)
    if filters.explanation is not None:
        has = Question.explanation.is_not(None)
        clauses.append(has if filters.explanation else ~has)
    if filters.q:
        pattern = _like_pattern(filters.q.strip())
        clauses.append(
            or_(
                Question.stem.ilike(pattern, escape="\\"),
                Question.id.ilike(pattern, escape="\\"),
            )
        )
    return clauses


def _count(session: Session, filtered: Select[object]) -> int:
    ids = filtered.with_only_columns(Question.id).order_by(None).subquery()
    return session.scalar(select(func.count()).select_from(ids)) or 0


def list_questions(
    session: Session,
    filters: QuestionFilter,
    limit: int,
    figures_base_url: str,
    after: str | None = None,
) -> AdminQuestionPage:
    """Up to ``limit`` matching questions after the id ``after``, the total and the next cursor."""
    filtered = admin_question_select().where(*filter_clauses(filters))
    total = _count(session, filtered)
    page_query = filtered
    if after is not None:
        page_query = page_query.where(Question.id > after)
    rows = list(session.execute(page_query.order_by(Question.id).limit(limit + 1)))
    items = [to_admin_question(row, figures_base_url) for row in rows[:limit]]
    next_cursor = encode_cursor(items[-1].id) if len(rows) > limit else None
    return AdminQuestionPage(items=items, total=total, next_cursor=next_cursor)
