"""A graded exam as the results page sees it."""

from __future__ import annotations

import datetime as dt
import uuid

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import ExamRecord


class ScorePoint(ApiModel):
    """One done exam's overall score: correct over total, as a whole percent."""

    id: uuid.UUID
    date: dt.date
    percent: int


class ExamDetail(ExamRecord):
    """An ``ExamRecord`` plus the score of the last done exam like it.

    ``previous`` has the same level, type and subject, and was submitted
    before this one (or is the latest one, while this exam is in progress).
    """

    previous: ScorePoint | None
