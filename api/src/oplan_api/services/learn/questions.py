"""Bank questions as Learn shows them: with their key, so feedback on the phone is instant.

A mock or practice paper never carries a key, so a question in the student's
open exam must never pass through here (``showable_ids`` leaves it out).
"""

from __future__ import annotations

from collections.abc import Iterator, Sequence

from oplan_api.services.pool import SubjectPool
from oplan_api.services.units import PoolQuestion


def _with_parents(question: PoolQuestion, by_id: dict[str, PoolQuestion]) -> Iterator[bool]:
    """For the question and each parent above it: whether it can be shown on its own terms."""
    visited: set[str] = set()
    current: PoolQuestion | None = question
    while current is not None:
        yield not current.blocked and current.id not in visited
        visited.add(current.id)
        if current.depends_on is None:
            return
        current = by_id.get(current.depends_on)
    yield False  # a parent is not servable


def showable_ids(pools: Sequence[SubjectPool]) -> set[str]:
    """The questions of ``pools`` that may be shown with their keys right now.

    The pools hold only servable questions. Left out are those in the student's
    open exam, and any question with a parent, at any depth, that is in the open
    exam or not servable: the parent is shown with it, key and all.
    """
    by_id = {question.id: question for pool in pools for question in pool.questions}
    return {q.id for q in by_id.values() if all(_with_parents(q, by_id))}
