"""What the loader did, and what the database now holds, as plain text.

The report shows counts and question ids only, never bank content.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Sequence
from dataclasses import dataclass
from typing import TYPE_CHECKING

from sqlalchemy import Connection, func, select

from oplan_api.loader.inactive import LETTER_ONLY_REASON, UNUSABLE_REASON
from oplan_api.loader.sqlupsert import table

if TYPE_CHECKING:
    from oplan_api.loader.pipeline import LoadResult, PreparedBank

ID_LIST_LIMIT = 20
# Markdown, LaTeX and HTML that a screen reader would read out literally.
ALT_MARKUP = ("$", "\\", "**", "<u>")


@dataclass(frozen=True, slots=True)
class CountRow:
    level: str
    subject: str
    topic: str
    active: int
    total: int


def bank_counts(conn: Connection, levels: Sequence[str]) -> list[CountRow]:
    """Bank questions per level, subject and topic, in catalog order."""
    lv, sj, tp, qs = table("levels"), table("subjects"), table("topics"), table("questions")
    query = (
        select(
            lv.c.slug,
            sj.c.slug,
            tp.c.slug,
            func.count().filter(qs.c.status == "active"),
            func.count(),
        )
        .select_from(qs)
        .join(sj, sj.c.id == qs.c.subject_id)
        .join(lv, lv.c.id == sj.c.level_id)
        .join(tp, tp.c.id == qs.c.topic_id)
        .where(qs.c.origin == "bank", lv.c.slug.in_(levels))
        .group_by(lv.c.id, sj.c.id, tp.c.id)
        .order_by(lv.c.sort_order, sj.c.sort_order, tp.c.sort_order)
    )
    return [CountRow(*row) for row in conn.execute(query)]


def _ids(ids: Sequence[str]) -> str:
    shown = ", ".join(ids[:ID_LIST_LIMIT])
    more = len(ids) - ID_LIST_LIMIT
    return f"{shown}, and {more} more" if more > 0 else shown


def figures_without_alt(bank: PreparedBank) -> int:
    """Figures no question gives alt text to."""
    return sum(1 for plan in bank.figures.values() if plan.alt is None)


def alt_with_markup(bank: PreparedBank) -> list[str]:
    """Ids of questions whose figure alt text holds markup."""
    return [
        q.id
        for f in bank.files
        for q in f.questions
        if q.figure and q.figure.alt and any(mark in q.figure.alt for mark in ALT_MARKUP)
    ]


def _inactive_sections(marked: dict[str, list[str]]) -> list[tuple[str, list[str]]]:
    known = [LETTER_ONLY_REASON, UNUSABLE_REASON]
    reasons = [r for r in known if r in marked] + sorted(r for r in marked if r not in known)
    return [(f"Inactive ({reason})", marked[reason]) for reason in reasons]


def _tree(rows: Sequence[CountRow]) -> list[str]:
    levels: dict[str, list[int]] = defaultdict(lambda: [0, 0])
    subjects: dict[tuple[str, str], list[int]] = defaultdict(lambda: [0, 0])
    for row in rows:
        for bucket in (levels[row.level], subjects[(row.level, row.subject)]):
            bucket[0] += row.active
            bucket[1] += row.total
    lines = [f"{'':34} {'active':>7} {'total':>7}"]
    level = subject = None
    for row in rows:
        if row.level != level:
            level, subject = row.level, None
            act, tot = levels[row.level]
            lines.append(f"{row.level:34} {act:>7} {tot:>7}")
        if row.subject != subject:
            subject = row.subject
            act, tot = subjects[(row.level, row.subject)]
            lines.append(f"  {row.subject:32} {act:>7} {tot:>7}")
        lines.append(f"    {row.topic:30} {row.active:>7} {row.total:>7}")
    grand = (sum(r.active for r in rows), sum(r.total for r in rows))
    lines.append(f"{'all levels':34} {grand[0]:>7} {grand[1]:>7}")
    return lines


def _regraded_lines(result: LoadResult) -> list[str]:
    """Questions whose changed key re-graded past answers, with the totals."""
    if not result.regraded:
        return []
    ids = sorted(result.regraded)
    answers = sum(r.answers for r in result.regraded.values())
    flipped = sum(r.score_changes for r in result.regraded.values())
    return [
        "",
        f"Keys changed, past answers re-graded: {len(ids)}",
        f"  {_ids(ids)}",
        f"  {answers} answers re-graded, {flipped} changed between right and wrong",
    ]


def format_report(bank: PreparedBank, result: LoadResult, *, dry_run: bool) -> str:
    lines = [
        f"Read {len(bank.files)} files, {bank.question_count} questions "
        f"({bank.manifest.origin} manifest).",
        "",
        "Writes:",
        *(f"  {name:10} {counts}" for name, counts in result.counts.items()),
    ]
    if result.deactivated_topics:
        lines.append(f"  topics no longer listed, set inactive: {result.deactivated_topics}")
    sections = [
        *_inactive_sections(bank.marked_inactive),
        ("Kept admin edits (use --force-edited to overwrite)", result.kept_edited),
        ("Edited questions given the bank's explanation", result.explanation_filled),
        ("Overwrote admin edits", result.overwritten_edited),
        ("Retired (missing from bank)", result.retired),
    ]
    for title, ids in sections:
        if ids:
            lines += ["", f"{title}: {len(ids)}", f"  {_ids(ids)}"]
    lines += _regraded_lines(result)
    markup = alt_with_markup(bank)
    lines += [
        "",
        f"Figures without alt text: {figures_without_alt(bank)}",
        f"Alt text with markup ({', '.join(ALT_MARKUP)}): {len(markup)}",
    ]
    if markup:
        lines.append(f"  {_ids(markup)}")
    lines += ["", "Bank questions in the database:", *_tree(result.totals)]
    if dry_run:
        lines += ["", "Dry run: rolled back, nothing was saved."]
    return "\n".join(lines)
