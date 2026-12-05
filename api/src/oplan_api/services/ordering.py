"""Ordering a subject's picked units for the exam paper (step 10 of the builder).

The units are shuffled with the exam's seeded RNG. Questions that share a
passage are then pulled into one block, which sits where its first question
landed and keeps bank order inside, so each passage is shown once with its
questions under it. A ``depends_on`` chain is one unit, so a dependent always
sits right after its parent. Options are never shuffled.
"""

from __future__ import annotations

from collections.abc import Sequence
from random import Random

from oplan_api.services.units import Unit


def _bank_order(unit: Unit) -> tuple[int, str]:
    return (unit.sort_key, unit.key)


def order_units(units: Sequence[Unit], rng: Random) -> list[Unit]:
    """``units`` in exam order: shuffled, with each passage's units together in bank order."""
    shuffled = sorted(units, key=lambda u: u.key)
    rng.shuffle(shuffled)
    blocks: list[list[Unit]] = []
    passage_blocks: dict[str, list[Unit]] = {}
    for unit in shuffled:
        if unit.passage_id is None:
            blocks.append([unit])
        elif unit.passage_id in passage_blocks:
            passage_blocks[unit.passage_id].append(unit)
        else:
            block = [unit]
            passage_blocks[unit.passage_id] = block
            blocks.append(block)
    return [unit for block in blocks for unit in sorted(block, key=_bank_order)]
