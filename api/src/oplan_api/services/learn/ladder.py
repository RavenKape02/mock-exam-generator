"""The review ladder: when a question the student got wrong comes back.

A wrong answer puts the question on the first rung, due the next day. Each
right answer given when it is due moves it up: 3 days, then 7 days, then done.
"""

from __future__ import annotations

from datetime import date, timedelta

# Days until the question comes back, by stage.
INTERVALS = (1, 3, 7)
# The stage of a question that no longer comes back.
DONE = len(INTERVALS)
# Reviews a student gets per level and day.
DAILY_CAP = 15


def after_wrong(day: date) -> tuple[int, date]:
    """The stage and due date after a wrong answer given on ``day``."""
    return 0, day + timedelta(days=INTERVALS[0])


def after_right(stage: int, day: date) -> tuple[int, date | None]:
    """The stage and due date after a right answer on ``day`` to a question that was due."""
    if stage + 1 >= DONE:
        return DONE, None
    return stage + 1, day + timedelta(days=INTERVALS[stage + 1])
