"""A bulk ``INSERT ... ON CONFLICT DO UPDATE`` that only touches rows that changed.

The update runs only when some column would really change, so loading the same
bank twice writes nothing the second time (and ``updated_at`` stays put).
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

from sqlalchemy import Connection, Table, literal_column, or_
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.sql.elements import ColumnElement

from oplan_api.models import Base

CHUNK_SIZE = 500


@dataclass(slots=True)
class WriteCounts:
    """Rows inserted, updated and left as they were, for one table."""

    inserted: int = 0
    updated: int = 0
    unchanged: int = 0

    def add(self, other: WriteCounts) -> None:
        self.inserted += other.inserted
        self.updated += other.updated
        self.unchanged += other.unchanged

    def __str__(self) -> str:
        return f"{self.inserted} new, {self.updated} updated, {self.unchanged} unchanged"


def table(name: str) -> Table:
    return Base.metadata.tables[name]


def upsert(
    conn: Connection,
    target: Table,
    rows: Sequence[Mapping[str, Any]],
    *,
    conflict: Sequence[str],
    update: Mapping[str, ColumnElement[Any]] | None = None,
    touch: Mapping[str, ColumnElement[Any]] | None = None,
) -> WriteCounts:
    """Insert ``rows``, updating conflicting rows whose values differ.

    ``update`` maps a column to its new value (default: every non-conflict
    column of the first row, taken from ``excluded``). A row is updated only if
    one of those values differs from the stored one. ``touch`` adds columns set
    on update that do not count as a change (``updated_at``). Rows are written
    in order, in chunks, so a parent listed before its child is inserted first.
    """
    counts = WriteCounts()
    if not rows:
        return counts
    statement = pg_insert(target)
    if update is None:
        update = {name: statement.excluded[name] for name in rows[0] if name not in set(conflict)}
    changed = or_(*(target.c[name].is_distinct_from(value) for name, value in update.items()))
    statement = statement.on_conflict_do_update(
        index_elements=list(conflict),
        set_={**update, **(touch or {})},
        where=changed,
    ).returning(literal_column("(xmax = 0)").label("inserted"))
    for start in range(0, len(rows), CHUNK_SIZE):
        chunk = [dict(row) for row in rows[start : start + CHUNK_SIZE]]
        written = [bool(row.inserted) for row in conn.execute(statement, chunk)]
        counts.inserted += sum(written)
        counts.updated += len(written) - sum(written)
        counts.unchanged += len(chunk) - len(written)
    return counts
