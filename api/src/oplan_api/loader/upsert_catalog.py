"""Upsert the rows questions point at: topics, sources, sections and passages."""

from __future__ import annotations

from collections import Counter
from collections.abc import Sequence
from dataclasses import dataclass, field

from sqlalchemy import Connection, select, tuple_, update

from oplan_api.loader.errors import BankValidationError
from oplan_api.loader.manifest import Manifest
from oplan_api.loader.shapes import BankFile
from oplan_api.loader.sqlupsert import WriteCounts, table, upsert


@dataclass(slots=True)
class CatalogIds:
    """Database ids the question rows need, keyed by bank names."""

    levels: dict[str, int] = field(default_factory=dict)  # level slug
    subjects: dict[tuple[str, str], int] = field(default_factory=dict)  # (level, app slug)
    topics: dict[tuple[int, str], int] = field(default_factory=dict)  # (subject id, slug)
    sources: dict[str, int] = field(default_factory=dict)  # source slug
    sections: dict[tuple[int, int, str], int] = field(default_factory=dict)

    def subject_id(self, bank_file: BankFile) -> int:
        return self.subjects[(bank_file.level, bank_file.subject)]


@dataclass(slots=True)
class CatalogResult:
    ids: CatalogIds
    counts: dict[str, WriteCounts]
    deactivated_topics: int


def upsert_catalog(
    conn: Connection, manifest: Manifest, files: Sequence[BankFile]
) -> CatalogResult:
    ids = CatalogIds()
    _read_levels_and_subjects(conn, ids, files)
    counts = {
        "topics": _upsert_topics(conn, ids, files),
        "sources": _upsert_sources(conn, ids, manifest, files),
        "sections": _upsert_sections(conn, ids, files),
        "passages": _upsert_passages(conn, ids, files),
    }
    deactivated = _deactivate_missing_topics(conn, ids, files)
    return CatalogResult(ids, counts, deactivated)


def _read_levels_and_subjects(conn: Connection, ids: CatalogIds, files: Sequence[BankFile]) -> None:
    """Levels and subjects are seeded by the first migration; the loader never adds any."""
    levels, subjects = table("levels"), table("subjects")
    ids.levels = {slug: id_ for id_, slug in conn.execute(select(levels.c.id, levels.c.slug))}
    rows = conn.execute(
        select(subjects.c.id, levels.c.slug, subjects.c.slug, subjects.c.bank_slug).join(
            levels, levels.c.id == subjects.c.level_id
        )
    )
    bank_slugs: dict[tuple[str, str], str] = {}
    for subject_id, level, slug, bank_slug in rows:
        ids.subjects[(level, slug)] = subject_id
        bank_slugs[(level, slug)] = bank_slug
    problems = []
    for bank_file in files:
        key = (bank_file.level, bank_file.subject)
        if key not in ids.subjects:
            problems.append(f"{bank_file.rel_path}: no {bank_file.level} subject {key[1]!r}")
        elif bank_slugs[key] != bank_file.bank_subject:
            problems.append(f"{bank_file.rel_path}: subject slug differs from subjects.bank_slug")
    if problems:
        raise BankValidationError(problems)


def _upsert_topics(conn: Connection, ids: CatalogIds, files: Sequence[BankFile]) -> WriteCounts:
    """Topics in file order. High-school books repeat the same list, so the first one wins."""
    rows: dict[tuple[int, str], dict[str, object]] = {}
    per_subject: Counter[int] = Counter()
    for bank_file in files:
        subject_id = ids.subject_id(bank_file)
        for topic in bank_file.topics:
            if (subject_id, topic.slug) not in rows:
                per_subject[subject_id] += 1
                rows[(subject_id, topic.slug)] = {
                    "subject_id": subject_id,
                    "slug": topic.slug,
                    "name": topic.name,
                    "sort_order": per_subject[subject_id],
                    "is_active": True,
                }
    topics = table("topics")
    counts = upsert(conn, topics, list(rows.values()), conflict=("subject_id", "slug"))
    subject_ids = {key[0] for key in rows}
    for id_, subject_id, slug in conn.execute(
        select(topics.c.id, topics.c.subject_id, topics.c.slug).where(
            topics.c.subject_id.in_(subject_ids)
        )
    ):
        ids.topics[(subject_id, slug)] = id_
    return counts


def _deactivate_missing_topics(conn: Connection, ids: CatalogIds, files: Sequence[BankFile]) -> int:
    """Topics of the loaded subjects that no file lists any more. They are never deleted."""
    topics = table("topics")
    listed = {(ids.subject_id(f), t.slug) for f in files for t in f.topics}
    subject_ids = {key[0] for key in listed}
    if not subject_ids:
        return 0
    result = conn.execute(
        update(topics)
        .where(
            topics.c.subject_id.in_(subject_ids),
            topics.c.is_active.is_(True),
            tuple_(topics.c.subject_id, topics.c.slug).not_in(list(listed)),
        )
        .values(is_active=False)
    )
    return result.rowcount


def _upsert_sources(
    conn: Connection, ids: CatalogIds, manifest: Manifest, files: Sequence[BankFile]
) -> WriteCounts:
    rows = []
    for entry in manifest.sources:
        meta = next(
            (f.source_meta for f in files if f.source == entry.slug and f.source_meta), None
        )
        rows.append(
            {
                "slug": entry.slug,
                "level_id": ids.levels[entry.level],
                "title": meta.title if meta else None,
                "publisher": meta.publisher if meta else None,
                "kind": meta.kind if meta else None,
                "file": meta.file if meta else None,
            }
        )
    sources = table("sources")
    counts = upsert(conn, sources, rows, conflict=("slug",))
    slugs = [row["slug"] for row in rows]
    query = select(sources.c.slug, sources.c.id).where(sources.c.slug.in_(slugs))
    ids.sources = {slug: id_ for slug, id_ in conn.execute(query)}
    return counts


def _upsert_sections(conn: Connection, ids: CatalogIds, files: Sequence[BankFile]) -> WriteCounts:
    """One row per section code the questions use, with its directions (NULL if none)."""
    rows: dict[tuple[int, int, str], dict[str, object]] = {}
    for bank_file in files:
        source_id, subject_id = ids.sources[bank_file.source], ids.subject_id(bank_file)
        for question in bank_file.questions:
            code = question.section
            if code is not None and (source_id, subject_id, code) not in rows:
                rows[(source_id, subject_id, code)] = {
                    "source_id": source_id,
                    "subject_id": subject_id,
                    "code": code,
                    "directions": bank_file.directions.get(code),
                }
    sections = table("sections")
    conflict = ("source_id", "subject_id", "code")
    counts = upsert(conn, sections, list(rows.values()), conflict=conflict)
    if rows:
        source_ids = {key[0] for key in rows}
        for id_, source_id, subject_id, code in conn.execute(
            select(
                sections.c.id, sections.c.source_id, sections.c.subject_id, sections.c.code
            ).where(sections.c.source_id.in_(source_ids))
        ):
            ids.sections[(source_id, subject_id, code)] = id_
    return counts


def _upsert_passages(conn: Connection, ids: CatalogIds, files: Sequence[BankFile]) -> WriteCounts:
    rows = [
        {
            "id": passage.id,
            "subject_id": ids.subject_id(bank_file),
            "source_id": ids.sources[bank_file.source],
            "title": passage.title,
            "language": passage.language,
            "text": passage.text,
        }
        for bank_file in files
        for passage in bank_file.passages
    ]
    return upsert(conn, table("passages"), rows, conflict=("id",))
