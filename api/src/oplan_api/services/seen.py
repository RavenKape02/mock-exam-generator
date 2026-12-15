"""Marking questions as seen: at submit, and at a practice Check for the checked item.

An abandoned exam marks nothing more (its checked items were marked at Check).

The builder prefers questions a user has never seen, then the least recently
seen ones, so ``last_seen_at`` moves forward on every submit.
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.models import SeenQuestion


def mark_seen(session: Session, user_id: str, question_ids: Iterable[str], now: datetime) -> None:
    """Insert each question as first seen ``now``, or bump its last-seen time and count.

    One statement for the whole exam. The caller commits.
    """
    ids = list(dict.fromkeys(question_ids))
    if not ids:
        return
    statement = insert(SeenQuestion).values(
        [
            {"user_id": user_id, "question_id": qid, "first_seen_at": now, "last_seen_at": now}
            for qid in ids
        ]
    )
    session.execute(
        statement.on_conflict_do_update(
            index_elements=[SeenQuestion.user_id, SeenQuestion.question_id],
            set_={
                "last_seen_at": statement.excluded.last_seen_at,
                "times_seen": SeenQuestion.times_seen + 1,
            },
        )
    )
