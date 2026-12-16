"""Status rules for an exam being taken: only an in-progress exam can change.

Abandoning keeps the daily-limit charge (it is never refunded). It marks as
seen only what the student saw: the questions answered or flagged in the saved
progress and the one open at ``current`` (``routers/taking.py`` ``delete_exam``).
The rest of the paper stays unseen, so an exam discarded at once burns nothing.
"""

from __future__ import annotations

from datetime import datetime

from oplan_api.models import Exam
from oplan_api.services.timeutil import utc_now


class ExamDoneError(Exception):
    """The exam was already submitted."""


class ExamAbandonedError(Exception):
    """The exam was abandoned."""


def require_in_progress(exam: Exam) -> None:
    """Raise unless ``exam`` is still in progress."""
    if exam.status == "done":
        raise ExamDoneError
    if exam.status == "abandoned":
        raise ExamAbandonedError


def abandon_exam(exam: Exam, now: datetime | None = None) -> bool:
    """Mark an in-progress exam abandoned. False when it already was (a repeat request).

    Raises ``ExamDoneError`` for a submitted exam. The caller commits.
    """
    if exam.status == "abandoned":
        return False
    require_in_progress(exam)
    exam.status = "abandoned"
    exam.abandoned_at = now or utc_now()
    return True
