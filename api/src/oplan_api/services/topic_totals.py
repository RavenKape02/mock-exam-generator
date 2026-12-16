"""Topic results summed over done exams, and picking the weakest topics."""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from dataclasses import dataclass
from fractions import Fraction

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamTopicResult, Subject, Topic
from oplan_api.schemas.exam_record import TopicScore
from oplan_api.schemas.insights import WeakTopic
from oplan_api.services.scoring import percent


@dataclass(frozen=True, slots=True)
class TopicTotal:
    subject: str
    subject_order: int
    topic: str
    topic_order: int
    name: str
    correct: int
    total: int

    def score(self) -> TopicScore:
        return TopicScore(
            subject=self.subject, topic=self.topic, correct=self.correct, total=self.total
        )


def topic_totals(
    session: Session, user_id: str, level_id: int, exam_id: uuid.UUID | None = None
) -> list[TopicTotal]:
    """Correct and total per topic over the user's done exams of a level (or one exam).

    Rows come in subject order, then topic order.
    """
    query = (
        select(
            Subject.slug,
            Subject.sort_order,
            Topic.slug,
            Topic.sort_order,
            Topic.name,
            func.sum(ExamTopicResult.correct),
            func.sum(ExamTopicResult.total),
        )
        .join(Exam, Exam.id == ExamTopicResult.exam_id)
        .join(Subject, Subject.id == ExamTopicResult.subject_id)
        .join(Topic, Topic.id == ExamTopicResult.topic_id)
        .where(
            ExamTopicResult.user_id == user_id,
            Exam.user_id == user_id,
            Exam.status == "done",
            Exam.level_id == level_id,
        )
        .group_by(Subject.id, Topic.id)
        .order_by(Subject.sort_order, Subject.id, Topic.sort_order, Topic.id)
    )
    if exam_id is not None:
        query = query.where(Exam.id == exam_id)
    return [
        TopicTotal(subject, subject_order, topic, topic_order, name, int(correct), int(total))
        for subject, subject_order, topic, topic_order, name, correct, total in session.execute(
            query
        )
    ]


def weakest(totals: Iterable[TopicTotal], limit: int) -> list[WeakTopic]:
    """The ``limit`` topics with the lowest share right.

    Ties go to the topic with more answers (a surer reading), then subject and
    topic order. Topics with no answers are left out, and topics answered all
    right are not weak.
    """
    ranked = sorted(
        (t for t in totals if t.total > 0 and t.correct < t.total),
        key=lambda t: (Fraction(t.correct, t.total), -t.total, t.subject_order, t.topic_order),
    )
    return [
        WeakTopic(
            subject=t.subject,
            topic=t.topic,
            name=t.name,
            correct=t.correct,
            total=t.total,
            percent=percent(t.correct, t.total),
        )
        for t in ranked[:limit]
    ]
