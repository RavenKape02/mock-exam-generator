"""The progress page and the dashboard: trends and weak topics over done exams."""

from __future__ import annotations

import datetime as dt
import uuid

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import ExamRecord, TopicScore
from oplan_api.schemas.exams import SubjectSlug
from oplan_api.schemas.results import ScorePoint
from oplan_api.schemas.usage import Usage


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
    """Every done exam of one level: a trend per subject, totals per topic, the weakest four.

    ``mistakes`` counts the questions whose latest answer in a done exam of the level
    was wrong or blank and that can be retried now (servable, in no in-progress exam).
    ``saved`` is how many of the level's questions the student has saved.
    """

    subjects: list[SubjectTrend]
    topics: list[TopicScore]
    weakest: list[WeakTopic]
    mistakes: int
    saved: int


class Dashboard(ApiModel):
    """The student home page for one level.

    ``inProgress`` is the user's in-progress exam whatever its level (there is
    at most one). ``recent`` is the latest done exams of either mode, newest
    first. ``latestDone`` is the latest done mock (practice never counts as a
    score), ``fullTrend`` the latest full mocks' scores, oldest first, and
    ``weakTopics`` the weakest topics of ``latestDone``.
    """

    in_progress: ExamRecord | None
    latest_done: ExamRecord | None
    recent: list[ExamRecord]
    full_trend: list[ScorePoint]
    weak_topics: list[WeakTopic]
    usage: Usage
