"""How many questions each topic gets: miss rates from past results.

The weak-topic weight of topic ``t`` is its miss rate ``w_t``: the share of a
user's past answers in ``t`` that were wrong. Blanks are graded wrong, so they
count as misses here too. Only submitted exams count, of any type, so a
one-subject exam feeds the next full exam and the other way round.
"""

from __future__ import annotations

from collections.abc import Collection
from dataclasses import dataclass
from fractions import Fraction

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamTopicResult


@dataclass(frozen=True, slots=True)
class TopicHistory:
    """A user's past answers in one topic: how many were right out of how many."""

    correct: int
    total: int

    @property
    def miss_rate(self) -> Fraction:
        """``w_t = (total - correct) / total``, or 0 when there are no answers yet."""
        if self.total <= 0:
            return Fraction(0)
        return Fraction(self.total - self.correct, self.total)


def topic_history(
    session: Session, user_id: str, subject_ids: Collection[int]
) -> dict[int, TopicHistory]:
    """Past answers per topic id for ``user_id`` in ``subject_ids``, from done exams only.

    Topics with no answers are simply missing from the result.
    """
    if not subject_ids:
        return {}
    rows = session.execute(
        select(
            ExamTopicResult.topic_id,
            func.sum(ExamTopicResult.correct),
            func.sum(ExamTopicResult.total),
        )
        .join(Exam, Exam.id == ExamTopicResult.exam_id)
        .where(
            ExamTopicResult.user_id == user_id,
            ExamTopicResult.subject_id.in_(subject_ids),
            Exam.status == "done",
        )
        .group_by(ExamTopicResult.topic_id)
    ).all()
    return {
        topic_id: TopicHistory(correct=int(correct), total=int(total))
        for topic_id, correct, total in rows
    }
