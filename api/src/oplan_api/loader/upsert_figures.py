"""Figure rows: one per referenced image file, with the alt text questions share.

Until ``--upload-figures`` has run, a row describes the original file: its
size, sha256 and a content-hashed R2 key, with ``uploaded_at`` NULL. When an
upload later stores resized bytes, the loader keeps that row's derived columns
as long as the original file is unchanged; a changed original resets them.
That includes ``variant_widths``: a new original has no copies in R2 yet.
"""

from __future__ import annotations

import hashlib
import mimetypes
from collections.abc import Sequence
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, UnidentifiedImageError
from sqlalchemy import Connection, case, null
from sqlalchemy.dialects.postgresql import insert as pg_insert

from oplan_api.loader.errors import BankValidationError
from oplan_api.loader.shapes import BankFile, BankQuestion
from oplan_api.loader.sqlupsert import WriteCounts, table, upsert

# Columns that describe the stored object and its copies. They follow source_sha256.
DERIVED = ("r2_key", "sha256", "content_type", "width", "height", "bytes", "variant_widths")


@dataclass(slots=True)
class FigurePlan:
    """One figure file and every question that shows it."""

    id: str
    path: Path
    level: str
    source: str
    questions: list[BankQuestion] = field(default_factory=list)

    @property
    def alt(self) -> str | None:
        """The longest alt text any question gives this figure (the first, on a tie)."""
        alts = [q.figure.alt for q in self.questions if q.figure and q.figure.alt]
        return max(alts, key=len) if alts else None


@dataclass(frozen=True, slots=True)
class FileFacts:
    sha256: str
    bytes: int
    width: int
    height: int
    content_type: str


def plan_figures(files: Sequence[BankFile]) -> dict[str, FigurePlan]:
    """Group questions by figure id. One id must always name the same file."""
    plans: dict[str, FigurePlan] = {}
    problems = []
    for bank_file in files:
        for question in bank_file.questions:
            if question.figure is None:
                continue
            figure_id = question.figure.figure_id
            plan = plans.setdefault(
                figure_id,
                FigurePlan(figure_id, question.figure.path, bank_file.level, bank_file.source),
            )
            if plan.path != question.figure.path:
                problems.append(f"figure id {figure_id} names two files ({question.id})")
            plan.questions.append(question)
    if problems:
        raise BankValidationError(problems)
    return plans


def figure_alt_override(question: BankQuestion, shared_alt: str | None) -> str | None:
    """The question's own alt, kept only when it differs from the figure's shared alt."""
    if question.figure is None or not question.figure.alt or question.figure.alt == shared_alt:
        return None
    return question.figure.alt


def read_file_facts(path: Path) -> FileFacts:
    data = path.read_bytes()
    try:
        with Image.open(path) as image:
            width, height = image.size
            content_type = Image.MIME.get(image.format or "") or ""
    except (UnidentifiedImageError, OSError) as exc:
        raise BankValidationError([f"figure {path.name} is not a readable image ({exc})"]) from None
    if not content_type:
        content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return FileFacts(hashlib.sha256(data).hexdigest(), len(data), width, height, content_type)


def r2_key(level: str, source: str, figure_id: str, sha256: str, suffix: str) -> str:
    """``{level}/{source}/{id}-{sha8}{suffix}``: the key changes whenever the bytes do."""
    return f"{level}/{source}/{figure_id}-{sha256[:8]}{suffix.lower()}"


def _relative(path: Path, bank_dir: Path) -> str:
    try:
        return path.relative_to(bank_dir).as_posix()
    except ValueError:
        raise BankValidationError([f"figure {path.name} is outside the bank folder"]) from None


def upsert_figures(
    conn: Connection,
    plans: dict[str, FigurePlan],
    bank_dir: Path,
    source_ids: dict[str, int],
) -> WriteCounts:
    rows = []
    for plan in plans.values():
        facts = read_file_facts(plan.path)
        rows.append(
            {
                "id": plan.id,
                "source_id": source_ids[plan.source],
                "r2_key": r2_key(plan.level, plan.source, plan.id, facts.sha256, plan.path.suffix),
                "original_path": _relative(plan.path, bank_dir),
                "source_sha256": facts.sha256,
                "sha256": facts.sha256,
                "content_type": facts.content_type,
                "width": facts.width,
                "height": facts.height,
                "bytes": facts.bytes,
                "variant_widths": [],
                "alt": plan.alt,
            }
        )
    figures = table("figures")
    excluded = pg_insert(figures).excluded
    original_changed = figures.c.source_sha256.is_distinct_from(excluded.source_sha256)
    update = {
        "source_id": excluded.source_id,
        "original_path": excluded.original_path,
        "alt": excluded.alt,
        "source_sha256": excluded.source_sha256,
        **{
            name: case((original_changed, excluded[name]), else_=figures.c[name])
            for name in DERIVED
        },
        "uploaded_at": case((original_changed, null()), else_=figures.c.uploaded_at),
    }
    return upsert(conn, figures, rows, conflict=("id",), update=update)
