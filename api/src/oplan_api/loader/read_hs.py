"""Read a high-school bank file (``_staging/<book>/<subject>.json``) into the common shape.

High-school files carry ``level``, the book's ``source`` details, section
``directions``, and every question key (null when empty). A figure is
``{"file": "figures/x.webp", "alt": "..."}``, relative to the file.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from oplan_api.loader.errors import BankFormatError
from oplan_api.loader.jsonfields import (
    load_json_object,
    opt_int,
    opt_str,
    read_options,
    req_list,
    req_object,
    req_str,
    require_keys,
)
from oplan_api.loader.read_college import read_topics
from oplan_api.loader.shapes import (
    BankFile,
    BankPassage,
    BankQuestion,
    FigureUse,
    SourceMeta,
)

LEVEL = "high_school"
FILE_KEYS = ("level", "subject", "source", "directions", "topics", "passages", "questions")
QUESTION_KEYS = (
    "id",
    "section",
    "subject",
    "subsection",
    "printed_number",
    "page",
    "stem",
    "passage_id",
    "depends_on",
    "stimulus_note",
    "figure",
    "options",
    "key",
    "key_source",
    "explanation",
    "topic",
    "topic_hint",
    "flags",
)


def read_hs_file(path: Path, rel_path: str, source: str) -> BankFile:
    data = load_json_object(path, rel_path)
    require_keys(data, FILE_KEYS, rel_path)
    if data["level"] != LEVEL:
        raise BankFormatError(f"{rel_path}: level is {data['level']!r}, expected {LEVEL!r}")
    return BankFile(
        path=path,
        rel_path=rel_path,
        level=LEVEL,
        source=source,
        bank_subject=req_str(data, "subject", rel_path),
        topics=read_topics(data, rel_path),
        passages=[_passage(raw, rel_path) for raw in req_list(data, "passages", rel_path)],
        questions=[
            _question(raw, index, path.parent, rel_path)
            for index, raw in enumerate(req_list(data, "questions", rel_path))
        ],
        directions=_directions(data["directions"], rel_path),
        source_meta=_source_meta(data["source"], rel_path),
    )


def _source_meta(raw: Any, rel_path: str) -> SourceMeta:
    where = f"{rel_path} source"
    record = req_object(raw, where)
    return SourceMeta(
        title=opt_str(record, "title", where),
        publisher=opt_str(record, "publisher", where),
        kind=opt_str(record, "kind", where),
        file=opt_str(record, "file", where),
    )


def _directions(raw: Any, rel_path: str) -> dict[str, str]:
    record = req_object(raw, f"{rel_path} directions")
    if not all(isinstance(v, str) for v in record.values()):
        raise BankFormatError(f"{rel_path}: every direction must be a string")
    return dict(record)


def _passage(raw: Any, rel_path: str) -> BankPassage:
    record = req_object(raw, f"{rel_path} passage")
    where = f"{rel_path} passage {record.get('id')!r}"
    require_keys(record, ("id", "language", "title", "text"), where)
    return BankPassage(
        id=req_str(record, "id", where),
        text=req_str(record, "text", where),
        title=opt_str(record, "title", where),
        language=opt_str(record, "language", where),
    )


def _figure(raw: Any, base: Path, where: str) -> FigureUse | None:
    if raw is None:
        return None
    record = req_object(raw, f"{where} figure")
    path = (base / req_str(record, "file", where)).resolve()
    return FigureUse(path, opt_str(record, "alt", where))


def _flags(record: dict[str, Any], where: str) -> list[str]:
    flags = req_list(record, "flags", where)
    if not all(isinstance(flag, str) for flag in flags):
        raise BankFormatError(f"{where}: every flag must be a string")
    return list(flags)


def _question(raw: Any, index: int, base: Path, rel_path: str) -> BankQuestion:
    record = req_object(raw, f"{rel_path} question {index + 1}")
    where = f"{rel_path} question {record.get('id', index + 1)!r}"
    require_keys(record, QUESTION_KEYS, where)
    return BankQuestion(
        id=req_str(record, "id", where),
        topic=req_str(record, "topic", where),
        stem=req_str(record, "stem", where),
        options=read_options(record, where),
        key=req_str(record, "key", where),
        sort_key=index,
        key_source=req_str(record, "key_source", where),
        explanation=opt_str(record, "explanation", where),
        passage_id=opt_str(record, "passage_id", where),
        depends_on=opt_str(record, "depends_on", where),
        figure=_figure(record["figure"], base, where),
        section=req_str(record, "section", where),
        subsection=opt_str(record, "subsection", where),
        printed_number=opt_int(record, "printed_number", where),
        page=opt_int(record, "page", where),
        topic_hint=opt_str(record, "topic_hint", where),
        stimulus_note=opt_str(record, "stimulus_note", where),
        flags=_flags(record, where),
        subject=req_str(record, "subject", where),
    )
