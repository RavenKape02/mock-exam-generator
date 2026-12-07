"""Retire bank questions that the bank files no longer contain."""

from __future__ import annotations

from collections.abc import Collection, Iterable

from sqlalchemy import Connection, func, or_, select, update

from oplan_api.loader.sqlupsert import table

MISSING_REASON = "missing from bank"


def retire_missing(
    conn: Connection, subject_ids: Iterable[int], loaded_ids: Collection[str]
) -> list[str]:
    """Set ``status = 'inactive'`` on bank questions of these subjects that were not loaded.

    Rows are never deleted, because past exams point at them. Removed and
    flagged rows are left alone, and only the loaded subjects are touched, so
    ``--only college`` never retires a high-school question.
    """
    questions = table("questions")
    subject_list = sorted(set(subject_ids))
    if not subject_list:
        return []
    candidates = conn.execute(
        select(questions.c.id).where(
            questions.c.origin == "bank",
            questions.c.subject_id.in_(subject_list),
            or_(
                questions.c.status == "active",
                (questions.c.status == "inactive")
                & questions.c.inactive_reason.is_distinct_from(MISSING_REASON),
            ),
        )
    ).scalars()
    missing = sorted(set(candidates) - set(loaded_ids))
    for start in range(0, len(missing), 1000):
        conn.execute(
            update(questions)
            .where(questions.c.id.in_(missing[start : start + 1000]))
            .values(status="inactive", inactive_reason=MISSING_REASON, updated_at=func.now())
        )
    return missing
