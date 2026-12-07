"""Pick units: a ``depends_on`` chain travels as one unit, every other question alone.

A chain is a parent plus every question that depends on it, directly or
through others. It is charged to its root's topic and placed together, so a
dependent question never appears without its parent and never alone.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True, slots=True)
class PoolQuestion:
    """What the builder needs about one servable question of a subject."""

    id: str
    topic_id: int
    sort_key: int
    passage_id: str | None = None
    depends_on: str | None = None
    # When the user last saw it in a submitted exam; None if never.
    last_seen_at: datetime | None = None
    # In another in-progress exam of the same user.
    blocked: bool = False


@dataclass(frozen=True, slots=True)
class Unit:
    """Questions picked and placed together: the root first, then its dependents depth-first."""

    questions: tuple[PoolQuestion, ...]

    @property
    def root(self) -> PoolQuestion:
        return self.questions[0]

    @property
    def key(self) -> str:
        return self.root.id

    @property
    def topic_id(self) -> int:
        """The home topic: the whole unit is charged to its root's topic."""
        return self.root.topic_id

    @property
    def passage_id(self) -> str | None:
        return self.root.passage_id

    @property
    def size(self) -> int:
        return len(self.questions)

    @property
    def sort_key(self) -> int:
        return min(q.sort_key for q in self.questions)

    @property
    def fresh(self) -> bool:
        """Every member is unseen and free, so the unit can be picked as new."""
        return all(q.last_seen_at is None and not q.blocked for q in self.questions)

    @property
    def free(self) -> bool:
        """No member sits in another in-progress exam (the repeat fallback's rule)."""
        return not any(q.blocked for q in self.questions)

    @property
    def last_seen_at(self) -> datetime | None:
        """The most recent time any member was seen, or None if none was."""
        seen = [q.last_seen_at for q in self.questions if q.last_seen_at is not None]
        return max(seen) if seen else None


def _bank_order(question: PoolQuestion) -> tuple[int, str]:
    return (question.sort_key, question.id)


def build_units(questions: Iterable[PoolQuestion]) -> list[Unit]:
    """Group servable questions into units, sorted by root id.

    A question whose parent is not among ``questions`` (inactive, removed, or
    a figure not uploaded yet) is dropped together with its own dependents,
    because it must not appear without its parent. A parent whose dependent
    is missing still stands on its own. Questions caught in a ``depends_on``
    cycle have no root and are dropped too.
    """
    by_id = {q.id: q for q in questions}
    children: defaultdict[str, list[PoolQuestion]] = defaultdict(list)
    roots: list[PoolQuestion] = []
    for question in by_id.values():
        if question.depends_on is None:
            roots.append(question)
        elif question.depends_on in by_id:
            children[question.depends_on].append(question)

    units: list[Unit] = []
    for root in sorted(roots, key=lambda q: q.id):
        members: list[PoolQuestion] = []
        stack = [root]
        while stack:
            current = stack.pop()
            members.append(current)
            # Reversed so the earliest child in bank order is visited first.
            stack.extend(sorted(children[current.id], key=_bank_order, reverse=True))
        units.append(Unit(questions=tuple(members)))
    return units
