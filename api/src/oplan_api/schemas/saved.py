"""Saved questions: the questions a student keeps from the reviews of their exams."""

from __future__ import annotations

import uuid
from datetime import datetime

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import SubjectSlug


class SavedMark(ApiModel):
    """When the question was saved (the first save, if it was already saved)."""

    saved_at: datetime


class SavedQuestion(ApiModel):
    """One saved question, with the exam item it was first saved from.

    ``index`` is the item's 0-based position and ``n`` the number the student
    saw; the review of ``examId`` shows the question with its key and
    explanation. ``topic`` is the topic slug the exam was built with and
    ``stem`` the question on one line (``services.text.snippet``).
    ``hasFigure`` says the question has a figure that the review can show.
    """

    exam_id: uuid.UUID
    index: int
    n: int
    subject: SubjectSlug
    topic: str
    stem: str
    has_figure: bool
    saved_at: datetime


class SavedPage(ApiModel):
    """A page of saved questions, newest first. ``nextCursor`` is null on the last page."""

    items: list[SavedQuestion]
    next_cursor: str | None
