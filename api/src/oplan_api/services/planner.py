"""How many questions each topic gets: miss rates and the weak-topic split.

The weak-topic weight of topic ``t`` is its miss rate ``w_t``: the share of a
user's past answers in ``t`` that were wrong. Blanks are graded wrong, so they
count as misses here too. Only submitted exams count, of any type, so a
one-subject exam feeds the next full exam and the other way round. Each topic
looks only at its latest ``RECENT_EXAMS`` submitted exams that had it, so a
student who has improved stops being pulled back by old mistakes.

The split (Ch 3) gives each of the ``k`` topics ``x_t = N/(2k) + (N/2) * w_t / sum(w)``
questions, or ``N/k`` each when the user has no past answers in the subject or
never missed. Exact fractions are used, then largest-remainder rounding makes
the counts add up to ``N`` exactly.
"""

from __future__ import annotations

import math
from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass
from fractions import Fraction

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamTopicResult

RECENT_EXAMS = 5
"""How many of a topic's latest submitted exams feed its miss rate (the window is per topic)."""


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

    Each topic counts only the latest ``RECENT_EXAMS`` done exams that had it,
    newest first by submit time (exam id breaks ties). The window is per topic,
    so a run of exams without a topic never pushes that topic's history out.
    Topics with no answers are simply missing from the result.
    """
    if not subject_ids:
        return {}
    rank = (
        func.row_number()
        .over(
            partition_by=ExamTopicResult.topic_id,
            order_by=(Exam.submitted_at.desc(), Exam.id.desc()),
        )
        .label("rn")
    )
    ranked = (
        select(
            ExamTopicResult.topic_id,
            ExamTopicResult.correct,
            ExamTopicResult.total,
            rank,
        )
        .join(Exam, Exam.id == ExamTopicResult.exam_id)
        .where(
            ExamTopicResult.user_id == user_id,
            ExamTopicResult.subject_id.in_(subject_ids),
            Exam.status == "done",
        )
        .subquery()
    )
    rows = session.execute(
        select(ranked.c.topic_id, func.sum(ranked.c.correct), func.sum(ranked.c.total))
        .where(ranked.c.rn <= RECENT_EXAMS)
        .group_by(ranked.c.topic_id)
    ).all()
    return {
        topic_id: TopicHistory(correct=int(correct), total=int(total))
        for topic_id, correct, total in rows
    }


@dataclass(frozen=True, slots=True)
class TopicSlot:
    """A topic that can take questions (active, with at least one servable question)."""

    topic_id: int
    sort_order: int


@dataclass(frozen=True, slots=True)
class TopicTarget:
    """One topic's share of a subject: the exact share ``x_t`` and the rounded count ``n_t``."""

    topic_id: int
    sort_order: int
    miss_rate: Fraction | None  # None when the user has no past answers in this topic
    share: Fraction
    count: int


def largest_remainder(
    total: int, shares: Sequence[Fraction], tie_keys: Sequence[tuple[object, ...]]
) -> list[int]:
    """Round ``shares`` (which add up to ``total``) to whole numbers that add up to ``total``.

    Each share is rounded down, then the leftover is handed out one each to the
    largest fractional parts. Equal fractional parts go in ``tie_keys`` order
    (smallest key first).
    """
    if len(shares) != len(tie_keys):
        raise ValueError("shares and tie_keys must have the same length")
    if not shares:
        return []
    counts = [math.floor(share) for share in shares]
    leftover = total - sum(counts)
    order = sorted(range(len(shares)), key=lambda i: (-(shares[i] - counts[i]), tie_keys[i]))
    for step in range(max(leftover, 0)):
        counts[order[step % len(order)]] += 1
    return counts


def split_counts(
    topics: Sequence[TopicSlot], n: int, history: Mapping[int, TopicHistory]
) -> list[TopicTarget]:
    """Split ``n`` questions over ``topics`` with the weak-topic formula.

    Ties in rounding go to the higher miss rate, then the lower ``sort_order``
    (then the lower topic id, so the result never depends on input order).
    """
    if not topics:
        return []
    k = len(topics)
    known = {t.topic_id: history[t.topic_id] for t in topics if t.topic_id in history}
    answered = any(h.total > 0 for h in known.values())
    weights = {
        t.topic_id: (known[t.topic_id].miss_rate if t.topic_id in known else Fraction(0))
        for t in topics
    }
    weight_sum = sum(weights.values(), Fraction(0))

    if not answered or weight_sum == 0:
        shares = [Fraction(n, k) for _ in topics]
    else:
        shares = [
            Fraction(n, 2 * k) + Fraction(n, 2) * weights[t.topic_id] / weight_sum for t in topics
        ]
    counts = largest_remainder(
        n,
        shares,
        [(-weights[t.topic_id], t.sort_order, t.topic_id) for t in topics],
    )
    return [
        TopicTarget(
            topic_id=t.topic_id,
            sort_order=t.sort_order,
            miss_rate=(
                known[t.topic_id].miss_rate
                if t.topic_id in known and known[t.topic_id].total > 0
                else None
            ),
            share=share,
            count=count,
        )
        for t, share, count in zip(topics, shares, counts, strict=True)
    ]
