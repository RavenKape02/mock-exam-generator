"""Picking units for one subject, topic by topic (steps 7 to 9 of the builder).

Every topic has room for its target count. Units are taken in a seeded
random order while they fit. When a unit opens a passage, its siblings (other
units on the same passage) are pulled in too wherever their own topic still
has room, and a topic prefers units whose passage is already in the exam.
That keeps passage groups whole when it can, so a Reading section is a few
passages with several questions each rather than many passages with one.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from collections.abc import Iterable, Sequence
from fractions import Fraction
from random import Random

from oplan_api.services.planner import TopicTarget, largest_remainder
from oplan_api.services.units import Unit


class SubjectPicker:
    """The units picked so far for one subject, and the room left in each topic."""

    def __init__(
        self, units: Sequence[Unit], targets: Sequence[TopicTarget], limit: int, rng: Random
    ) -> None:
        self.targets = list(targets)
        self.limit = limit
        self.room: dict[int, int] = {t.topic_id: t.count for t in targets}
        self.picked: list[Unit] = []
        self.charged: Counter[int] = Counter()
        self._picked_keys: set[str] = set()
        self._passages: set[str] = set()
        # One seeded shuffle; every later choice keeps this order.
        self.order = sorted(units, key=lambda u: u.key)
        rng.shuffle(self.order)

    @property
    def total(self) -> int:
        return sum(u.size for u in self.picked)

    def is_picked(self, unit: Unit) -> bool:
        return unit.key in self._picked_keys

    def fresh_units(self) -> list[Unit]:
        """Unpicked units whose every question is unseen and free, in the shuffled order."""
        return [u for u in self.order if u.fresh and not self.is_picked(u)]

    def fill_fresh(self) -> None:
        """Step 7: fill each topic, biggest target first, with unseen units."""
        topic_ids = [
            t.topic_id
            for t in sorted(self.targets, key=lambda t: (-t.count, t.sort_order, t.topic_id))
        ]
        self.fill(topic_ids, self.fresh_units())

    def cover_shortfall(self) -> None:
        """Step 8: hand what the short topics could not fill to topics that still have units.

        Each round spreads the whole shortfall over the topics with unseen
        units left, by largest remainder in proportion to their share ``x_t``.
        If a round takes nothing (the units left are too big for their share),
        one last pass takes any unit that still fits in the subject.
        """
        while self.total < self.limit:
            remaining = self.fresh_units()
            open_ids = {u.topic_id for u in remaining}
            open_targets = [t for t in self.targets if t.topic_id in open_ids]
            if not open_targets:
                return
            short = self.limit - self.total
            share_sum = sum((t.share for t in open_targets), Fraction(0))
            extra = largest_remainder(
                short,
                [short * t.share / share_sum for t in open_targets],
                [(-(t.miss_rate or 0), t.sort_order, t.topic_id) for t in open_targets],
            )
            self.room = {t.topic_id: e for t, e in zip(open_targets, extra, strict=True)}
            before = self.total
            order = sorted(open_targets, key=lambda t: (-self.room[t.topic_id], t.sort_order))
            self.fill([t.topic_id for t in order], remaining)
            if self.total == before:
                self.take_any(remaining)
                return

    def take_any(self, ranked: Sequence[Unit]) -> None:
        """Take units in ``ranked`` order, ignoring topic room, while they fit the subject."""
        for unit in ranked:
            if not self.is_picked(unit) and self.total + unit.size <= self.limit:
                self.take(unit, charge_room=False)

    def fill(self, topic_ids: Iterable[int], ranked: Sequence[Unit]) -> None:
        """Fill ``topic_ids`` in turn from ``ranked`` (best first), pulling passage siblings."""
        by_topic: defaultdict[int, list[Unit]] = defaultdict(list)
        by_passage: defaultdict[str, list[Unit]] = defaultdict(list)
        for unit in ranked:
            by_topic[unit.topic_id].append(unit)
            if unit.passage_id is not None:
                by_passage[unit.passage_id].append(unit)
        for topic_id in topic_ids:
            while (unit := self._next_for(by_topic[topic_id])) is not None:
                self.take(unit)
                if unit.passage_id is not None:
                    for sibling in by_passage[unit.passage_id]:
                        if self.fits(sibling):
                            self.take(sibling)

    def fits(self, unit: Unit) -> bool:
        """Unpicked, within its topic's room, and within the subject's limit."""
        return (
            not self.is_picked(unit)
            and unit.size <= self.room.get(unit.topic_id, 0)
            and self.total + unit.size <= self.limit
        )

    def take(self, unit: Unit, *, charge_room: bool = True) -> None:
        self.picked.append(unit)
        self._picked_keys.add(unit.key)
        self.charged[unit.topic_id] += unit.size
        if unit.passage_id is not None:
            self._passages.add(unit.passage_id)
        if charge_room:
            self.room[unit.topic_id] = self.room.get(unit.topic_id, 0) - unit.size

    def _next_for(self, candidates: Sequence[Unit]) -> Unit | None:
        """The first candidate that fits, preferring one whose passage is already in."""
        first: Unit | None = None
        for unit in candidates:
            if not self.fits(unit):
                continue
            if unit.passage_id is not None and unit.passage_id in self._passages:
                return unit
            if first is None:
                first = unit
        return first
