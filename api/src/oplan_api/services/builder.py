"""Building one exam: which questions each subject gets, and in what order.

Pure functions over loaded pools, so the whole algorithm runs (and is
tested) without a database. See section 6 of docs/BACKEND_PLAN.md.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import dataclass, field
from random import Random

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
    # Questions charged to each home topic (a depends_on chain counts for its root's topic).
    charged: dict[int, int] = field(default_factory=dict)

    @property
    def questions(self) -> list[PoolQuestion]:
        return [q for unit in self.units for q in unit.questions]

    @property
    def count(self) -> int:
        return sum(unit.size for unit in self.units)

    @property
    def repeats(self) -> set[str]:
        """Ids of picked questions the user has already seen (the repeat fallback's picks)."""
        return {q.id for q in self.questions if q.last_seen_at is not None}

    @property
    def short_by(self) -> int:
        return max(self.requested - self.count, 0)


def section_minutes(count: int, minutes_per_question: float) -> int:
    """``ceil(count * MINUTES_PER_QUESTION)``: 60 questions get 60 minutes by default."""
    return math.ceil(count * minutes_per_question)


def build_subject(
    pool: SubjectPool, n: int, history: Mapping[int, TopicHistory], rng: Random
) -> SubjectBuild:
    """Pick up to ``n`` questions of one subject for the user the pool was loaded for."""
    targets = split_counts(pool.slots, n, history)
    picker = SubjectPicker(build_units(pool.questions), targets, n, rng)
    picker.fill_fresh()
    picker.cover_shortfall()
    picker.fill_repeats()
    return SubjectBuild(
        pool=pool,
        requested=n,
        targets=targets,
        units=list(picker.picked),
        charged=dict(picker.charged),
    )
