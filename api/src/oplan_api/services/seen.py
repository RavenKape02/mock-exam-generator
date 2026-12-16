"""Marking questions as seen: at submit, at a practice Check, and at a discard.

A submit marks every question of the exam. A practice Check marks the checked
item. A discard marks only what the student saw: the questions answered or
flagged in the saved progress and the one open at ``current``, minus any the
exam already has an answer row for (those were marked at Check), so a
discard never counts a question twice.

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
