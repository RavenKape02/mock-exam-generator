"""The load, step by step: read, normalize, assign languages, validate, mark inactive, then write.

Everything before :func:`write_bank` works on files only, so a bank that
fails a check never reaches the database. :func:`write_bank` runs on the
caller's connection and never commits: the caller owns the one transaction.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

from sqlalchemy import Connection

from oplan_api.loader.inactive import mark_inactive
from oplan_api.loader.language import assign_languages
from oplan_api.loader.manifest import Manifest
from oplan_api.loader.normalize import normalize_files
from oplan_api.loader.reading import read_bank
from oplan_api.loader.report import CountRow, bank_counts
from oplan_api.loader.retire import retire_missing
from oplan_api.loader.shapes import BankFile
from oplan_api.loader.sqlupsert import WriteCounts
from oplan_api.loader.upsert_catalog import upsert_catalog
from oplan_api.loader.upsert_figures import FigurePlan, plan_figures, upsert_figures
from oplan_api.loader.upsert_questions import upsert_questions
from oplan_api.loader.validate import check_bank
from oplan_api.services.regrade import RegradeResult


@dataclass(slots=True)
class PreparedBank:
    """A read, normalized and validated bank, ready to write."""

    bank_dir: Path
    manifest: Manifest
    files: list[BankFile]
    figures: dict[str, FigurePlan]
    marked_inactive: dict[str, list[str]]  # reason -> question ids

    @property
    def question_count(self) -> int:
        return sum(len(f.questions) for f in self.files)


@dataclass(slots=True)
class LoadResult:
    counts: dict[str, WriteCounts]
    deactivated_topics: int
    kept_edited: list[str] = field(default_factory=list)
    explanation_filled: list[str] = field(default_factory=list)
    overwritten_edited: list[str] = field(default_factory=list)
    regraded: dict[str, RegradeResult] = field(default_factory=dict)  # question id -> re-grade
    retired: list[str] = field(default_factory=list)
    totals: list[CountRow] = field(default_factory=list)


def prepare_bank(bank_dir: Path, manifest: Manifest) -> PreparedBank:
    files = read_bank(manifest, bank_dir)
    normalize_files(files)
    assign_languages(files)
    check_bank(files)
    marked = mark_inactive(files)
    return PreparedBank(bank_dir, manifest, files, plan_figures(files), marked)


def write_bank(conn: Connection, bank: PreparedBank, *, force_edited: bool = False) -> LoadResult:
    """Upsert in foreign-key order, retire what is gone, and count what is there.

    A question whose key changes has its past answers re-graded in the same
    transaction (``services.regrade``), so scores never lag the bank.
    """
    catalog = upsert_catalog(conn, bank.manifest, bank.files)
    counts = dict(catalog.counts)
    counts["figures"] = upsert_figures(conn, bank.figures, bank.bank_dir, catalog.ids.sources)
    questions = upsert_questions(
        conn, bank.files, catalog.ids, bank.figures, force_edited=force_edited
    )
    counts["questions"] = questions.counts
    subject_ids = {catalog.ids.subject_id(f) for f in bank.files}
    retired = retire_missing(conn, subject_ids, {q.id for f in bank.files for q in f.questions})
    levels = sorted({f.level for f in bank.files})
    return LoadResult(
        counts=counts,
        deactivated_topics=catalog.deactivated_topics,
        kept_edited=questions.kept_edited,
        explanation_filled=questions.explanation_filled,
        overwritten_edited=questions.overwritten_edited,
        regraded=questions.regraded,
        retired=retired,
        totals=bank_counts(conn, levels),
    )
