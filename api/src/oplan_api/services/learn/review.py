"""Today's Daily review: which due questions to ask, and in what order."""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Subject
from oplan_api.schemas.learn import LearnReview
from oplan_api.services.learn.ladder import DAILY_CAP
from oplan_api.services.learn.questions import load_learn_questions
from oplan_api.services.learn.review_list import due_ids, reviewed_today
from oplan_api.services.pool import load_pools
from oplan_api.services.timeutil import local_day, utc_now
from oplan_api.services.units import PoolQuestion


def asking_order(ids: Sequence[str], by_id: Mapping[str, PoolQuestion]) -> list[str]:
    """``ids`` with questions on one passage together, next to the first of them.

    A question whose parent is also being asked comes after it, because it shows
    the parent's answer. Such a chain is never split: as in an exam, it sits with
    its first question's passage, even when a later one is on another passage.
    """
    chosen = set(ids)
    blocks: dict[str, dict[str, None]] = {}
    for question_id in ids:
        chain = [question_id]
        while (parent := by_id[chain[-1]].depends_on) in chosen and parent not in chain:
            chain.append(parent)
        root = chain[-1]
        block = blocks.setdefault(by_id[root].passage_id or root, {})
        block.update(dict.fromkeys(reversed(chain)))
    return [question_id for block in blocks.values() for question_id in block]


def daily_review(
    session: Session,
    user_id: str,
    level_id: int,
    settings: Settings,
    now: datetime | None = None,
) -> LearnReview:
    """The questions still to review today, at most 15 a day per level, oldest due first."""
    today = local_day(now or utc_now(), settings.tz)
    left = DAILY_CAP - reviewed_today(session, user_id, level_id, today, settings.tz)
    if left <= 0:
        return LearnReview(questions=[], passages={})
    subjects = session.scalars(
        select(Subject).where(Subject.level_id == level_id).order_by(Subject.sort_order, Subject.id)
    ).all()
    pools = load_pools(session, user_id, subjects)
    by_id = {question.id: question for pool in pools for question in pool.questions}
    picked = due_ids(session, user_id, pools, today)[:left]
    questions, passages = load_learn_questions(session, asking_order(picked, by_id), settings)
    return LearnReview(questions=questions, passages=passages)
