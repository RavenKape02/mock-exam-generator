"""The progress page: trends and weak topics over done exams."""

from __future__ import annotations

import datetime as dt
import uuid

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import TopicScore
from oplan_api.schemas.exams import SubjectSlug


class WeakTopic(ApiModel):
    """A topic's share answered right, weakest first. ``name`` is the topic's display name."""

    subject: SubjectSlug
    topic: str
    name: str
    correct: int
    total: int
    percent: int


class TrendPoint(ApiModel):
    """One done exam's score in one subject."""

    exam_id: uuid.UUID
    date: dt.date
    percent: int


class SubjectTrend(ApiModel):
    slug: SubjectSlug
    trend: list[TrendPoint]  # oldest first


class ProgressReport(ApiModel):
    """Every done exam of one level: a trend per subject, totals per topic, the weakest four."""

    subjects: list[SubjectTrend]
    topics: list[TopicScore]
    weakest: list[WeakTopic]
