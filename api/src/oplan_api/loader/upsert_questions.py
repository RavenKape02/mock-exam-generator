"""Upsert bank questions, parents before the questions that depend on them."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy import Connection, case, func, null, or_, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.sql.elements import ColumnElement

from oplan_api.loader.shapes import BankFile, BankQuestion
from oplan_api.loader.sqlupsert import WriteCounts, table, upsert
from oplan_api.loader.upsert_catalog import CatalogIds
from oplan_api.loader.upsert_figures import FigurePlan, figure_alt_override

# What an admin can edit (PATCH /api/admin/questions/{id}). The loader keeps
# these as edited unless --force-edited is given. key_source goes with key:
# an admin who changes the key marks it 'fixed', and a reload must not undo that.
EDITABLE = ("topic_id", "stem", "options", "key", "key_source", "explanation")
# Statuses an admin or the pipeline set; the loader never overrides them.
KEPT_STATUSES = ("removed", "flagged")


@dataclass(slots=True)
class QuestionResult:
    counts: WriteCounts
    kept_edited: list[str] = field(default_factory=list)
    # Kept edits whose empty explanation was filled from the bank (a subset of kept_edited).
    explanation_filled: list[str] = field(default_factory=list)
    overwritten_edited: list[str] = field(default_factory=list)


def parents_first(files: Sequence[BankFile]) -> list[tuple[BankFile, BankQuestion]]:
    """Every question, in file order, except that a depends_on parent comes before its child."""
    entries = [(f, q) for f in files for q in f.questions]
    by_id = {q.id: (f, q) for f, q in entries}
    ordered: list[tuple[BankFile, BankQuestion]] = []
    placed: set[str] = set()
    for entry in entries:
        chain = []
        current: tuple[BankFile, BankQuestion] | None = entry
        while current is not None and current[1].id not in placed:
            chain.append(current)
            placed.add(current[1].id)
            parent = current[1].depends_on
            current = by_id.get(parent) if parent else None
        ordered.extend(reversed(chain))
    return ordered


def question_row(
    bank_file: BankFile,
    question: BankQuestion,
    ids: CatalogIds,
    figures: dict[str, FigurePlan],
) -> dict[str, Any]:
    subject_id = ids.subject_id(bank_file)
    source_id = ids.sources[bank_file.source]
    figure = figures[question.figure.figure_id] if question.figure else None
    section_id = (
        ids.sections[(source_id, subject_id, question.section)] if question.section else None
    )
    return {
        "id": question.id,
        "origin": "bank",
        "subject_id": subject_id,
        "topic_id": ids.topics[(subject_id, question.topic)],
        "source_id": source_id,
        "passage_id": question.passage_id,
        "depends_on": question.depends_on,
        "figure_id": figure.id if figure else None,
        "figure_alt": figure_alt_override(question, figure.alt) if figure else None,
        "section_id": section_id,
        "subsection": question.subsection,
        "printed_number": question.printed_number,
        "page": question.page,
        "sort_key": question.sort_key,
        "stem": question.stem,
        "options": question.options,
        "key": question.key,
        "key_source": question.key_source,
        "explanation": question.explanation,
        "language": question.language,
        "topic_hint": question.topic_hint,
        "stimulus_note": question.stimulus_note,
        "flags": question.flags,
        "status": question.status,
        "inactive_reason": question.inactive_reason,
    }


def _update_values(columns: Sequence[str], *, force_edited: bool) -> dict[str, ColumnElement[Any]]:
    questions = table("questions")
    excluded = pg_insert(questions).excluded
    values: dict[str, ColumnElement[Any]] = {
        name: excluded[name] for name in columns if name not in ("id", "origin")
    }
    # Spelled out as ORs: an expanding IN parameter cannot go into an executemany insert.
    keep_status = or_(*(questions.c.status == status for status in KEPT_STATUSES))
    for name in ("status", "inactive_reason"):
        values[name] = case((keep_status, questions.c[name]), else_=excluded[name])
    if force_edited:
        values["edited_at"] = null()
    else:
        not_edited = questions.c.edited_at.is_(None)
        for name in EDITABLE:
            values[name] = case((not_edited, excluded[name]), else_=questions.c[name])
        # An edited question with no explanation still takes the bank's; an
        # explanation an admin wrote is never overwritten.
        values["explanation"] = case(
            (or_(not_edited, questions.c.explanation.is_(None)), excluded["explanation"]),
            else_=questions.c.explanation,
        )
    return values


def _edited(conn: Connection, ids: list[str]) -> dict[str, bool]:
    """Admin-edited question ids, each mapped to whether its stored explanation is empty."""
    questions = table("questions")
    found: dict[str, bool] = {}
    for start in range(0, len(ids), 1000):
        rows = conn.execute(
            select(questions.c.id, questions.c.explanation.is_(None)).where(
                questions.c.id.in_(ids[start : start + 1000]),
                questions.c.edited_at.is_not(None),
            )
        ).all()
        found.update((qid, bool(empty)) for qid, empty in rows)
    return found


def upsert_questions(
    conn: Connection,
    files: Sequence[BankFile],
    ids: CatalogIds,
    figures: dict[str, FigurePlan],
    *,
    force_edited: bool = False,
) -> QuestionResult:
    rows = [question_row(f, q, ids, figures) for f, q in parents_first(files)]
    if not rows:
        return QuestionResult(WriteCounts())
    edited = _edited(conn, [row["id"] for row in rows])
    counts = upsert(
        conn,
        table("questions"),
        rows,
        conflict=("id",),
        update=_update_values(list(rows[0]), force_edited=force_edited),
        touch={"updated_at": func.now()},
    )
    if force_edited:
        return QuestionResult(counts, overwritten_edited=sorted(edited))
    # _update_values lets the bank's explanation into an edited question that has none.
    filled = sorted(
        row["id"] for row in rows if edited.get(row["id"]) and row["explanation"] is not None
    )
    return QuestionResult(counts, kept_edited=sorted(edited), explanation_filled=filled)
