"""Building one exam: which questions each subject gets, and in what order.

Pure functions over loaded pools, so the whole algorithm runs (and is
tested) without a database. See section 6 of docs/BACKEND_PLAN.md.
"""

from __future__ import annotations

import math
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field
from decimal import Decimal
from random import Random

from oplan_api.services.ordering import order_units
from oplan_api.services.planner import TopicHistory, TopicTarget, split_counts
from oplan_api.services.pool import SubjectPool
from oplan_api.services.selection import SubjectPicker
from oplan_api.services.units import PoolQuestion, Unit, build_units


@dataclass(slots=True)
class SubjectBuild:
    """What one subject of an exam got: its targets and the picked units, in exam order."""

    pool: SubjectPool
    requested: int
    targets: list[TopicTarget]
    units: list[Unit] = field(default_factory=list)
    # The user's past results per topic, kept so the plan can show every topic's miss rate.
    history: Mapping[int, TopicHistory] = field(default_factory=dict)
    # Questions charged to each home topic (a depends_on chain counts for its root's topic).
    charged: dict[int, int] = field(default_factory=dict)
    # A mistakes practice only: how many of the user's mistakes in this subject could be
    # retried, before the count cap. None for every other build.
    mistakes: int | None = None

    @property
    def questions(self) -> list[PoolQuestion]:
        return [q for unit in self.units for q in unit.questions]

    @property
    def count(self) -> int:
        return sum(unit.size for unit in self.units)

    @property
    def repeats(self) -> set[str]:
        """Ids of picked questions the user has already seen (the repeat fallback's picks).

        A mistakes practice has none: every question in it is a retry by design.
        """
        if self.mistakes is not None:
            return set()
        return {q.id for q in self.questions if q.last_seen_at is not None}

    @property
    def short_by(self) -> int:
        return max(self.requested - self.count, 0)


@dataclass(frozen=True, slots=True)
class PlannedItem:
    """One question of the exam at its final place.

    ``position`` is 0-based across the exam and ``number = position + 1`` is
    what the student sees, in the exam, the review and the admin lookup.
    """

    position: int
    number: int
    section_position: int
    subject_id: int
    question: PoolQuestion
    is_repeat: bool


def section_minutes(count: int, minutes_per_question: float) -> int:
    """``ceil(count * MINUTES_PER_QUESTION)``: 60 questions get 60 minutes by default.

    The product is taken in decimal, so a setting such as 1.1 gives 50 questions
    55 minutes, not the 56 that binary float rounding (55.000000000000007) would.
    """
    return math.ceil(Decimal(str(minutes_per_question)) * count)


def build_subject(
    pool: SubjectPool,
    n: int,
    history: Mapping[int, TopicHistory],
    rng: Random,
    topic_id: int | None = None,
) -> SubjectBuild:
    """Pick up to ``n`` questions of one subject for the user the pool was loaded for.

    With ``topic_id`` every question comes from that topic: it gets the whole
    target, and the picker only sees units built from that topic's questions.
    Filtering the units (not just the targets) matters, because the shortfall and
    repeat steps ignore topic room and would otherwise pull in other topics. A
    chain whose parent is in another topic is left out, as is any other topic's
    passage sibling. The pool itself stays whole, so the plan can still count
    every topic's unseen questions.
    """
    slots = pool.slots
    questions = pool.questions
    if topic_id is not None:
        slots = [slot for slot in slots if slot.topic_id == topic_id]
        questions = [q for q in questions if q.topic_id == topic_id]
    targets = split_counts(slots, n, history)
    picker = SubjectPicker(build_units(questions), targets, n, rng)
    picker.fill_fresh()
    picker.cover_shortfall()
    picker.fill_repeats()
    return SubjectBuild(
        pool=pool,
        requested=n,
        targets=targets,
        units=order_units(picker.picked, rng),
        history=history,
        charged=dict(picker.charged),
    )


def build_exam(
    pools: Sequence[SubjectPool],
    n: int,
    history: Mapping[int, TopicHistory],
    seed: int,
    topic_id: int | None = None,
) -> list[SubjectBuild]:
    """Build every subject in ``pools`` (already in section order) from one seeded RNG.

    ``topic_id`` keeps a one-subject practice to one topic (see ``build_subject``).
    """
    rng = Random(seed)
    return [build_subject(pool, n, history, rng, topic_id) for pool in pools]


def lay_out(builds: Sequence[SubjectBuild]) -> list[PlannedItem]:
    """Number every picked question across the exam. Subjects that got none get no section."""
    items: list[PlannedItem] = []
    section_position = 0
    for build in builds:
        if build.count == 0:
            continue
        repeats = build.repeats
        for question in build.questions:
            position = len(items)
            items.append(
                PlannedItem(
                    position=position,
                    number=position + 1,
                    section_position=section_position,
                    subject_id=build.pool.subject.id,
                    question=question,
                    is_repeat=question.id in repeats,
                )
            )
        section_position += 1
    return items
