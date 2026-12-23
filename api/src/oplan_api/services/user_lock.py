"""One lock per student, taken first by every request that changes their Learn data.

A sync, a new Quick 5, an exam start and a submit each hold the student's
``users`` row until they commit, so two phones or tabs of one student take
turns: no question is given out twice and no answer is counted twice.

The lock order is the same everywhere: the user, then exams, then questions by
id (a submit locks its exam's questions in exam order), then ``review_items``,
then ``learn_answers``, rows by ``user_id``. An account deletion takes the user
first too (``FOR UPDATE``), and its cascade follows the same order. A key fix is
the exception: it already holds its question and never waits for a user
(``services/learn/regrade.py``).
"""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import User


def lock_user(session: Session, user_id: str) -> bool:
    """Hold the student's row until the transaction ends. False when the account is gone.

    ``FOR NO KEY UPDATE``: rows that point at the user can still be inserted
    elsewhere, such as a question report in another tab.
    """
    held = session.scalar(
        select(User.clerk_id).where(User.clerk_id == user_id).with_for_update(key_share=True)
    )
    return held is not None
