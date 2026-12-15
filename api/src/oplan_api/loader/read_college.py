"""Read a college bank file (``UPCAT/bank/<subject>.json``) into the common shape.

College files have ``exam`` and no ``level``, give no section or page data,
and some leave out ``passage_id`` and ``depends_on`` entirely, so those are
read with ``.get()``. A figure is a path string such as ``figures/x.webp``
(no alt text) or an object ``{"file": "figures/x.webp", "alt": "..."}``,
relative to the file. ``flags`` is an optional list of notes, and ``language``
an optional ``"en"`` or ``"fil"`` (see :mod:`oplan_api.loader.language`).
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from oplan_api.loader.errors import BankFormatError
from oplan_api.loader.jsonfields import (
    load_json_object,
    opt_str,
    opt_str_list,
    read_figure,
    read_options,
    req_list,
    req_object,
    req_str,
)
from oplan_api.loader.shapes import BankFile, BankPassage, BankQuestion, BankTopic

LEVEL = "college"


def read_college_file(path: Path, rel_path: str, source: str) -> BankFile:
    data = load_json_object(path, rel_path)
    level = data.get("level", LEVEL)
    if level != LEVEL:
        raise BankFormatError(f"{rel_path}: level is {level!r}, expected {LEVEL!r}")
    return BankFile(
        path=path,
        rel_path=rel_path,
        level=LEVEL,
        source=source,
        bank_subject=req_str(data, "subject", rel_path),
        topics=read_topics(data, rel_path),
        passages=[_passage(raw, rel_path) for raw in data.get("passages") or []],
        questions=[
            _question(raw, index, path.parent, rel_path)
            for index, raw in enumerate(req_list(data, "questions", rel_path))
        ],
    )


def read_topics(data: dict[str, Any], rel_path: str) -> list[BankTopic]:
    topics = []
    for index, raw in enumerate(req_list(data, "topics", rel_path), 1):
        where = f"{rel_path} topic {index}"
        topic = req_object(raw, where)
        topics.append(BankTopic(req_str(topic, "slug", where), req_str(topic, "name", where)))
    return topics


def _passage(raw: Any, rel_path: str) -> BankPassage:
    record = req_object(raw, f"{rel_path} passage")
    where = f"{rel_path} passage {record.get('id')!r}"
    return BankPassage(
        id=req_str(record, "id", where),
        text=req_str(record, "text", where),
        title=opt_str(record, "title", where),
        language=opt_str(record, "language", where),
    )


def _question(raw: Any, index: int, base: Path, rel_path: str) -> BankQuestion:
    record = req_object(raw, f"{rel_path} question {index + 1}")
    where = f"{rel_path} question {record.get('id', index + 1)!r}"
    return BankQuestion(
        id=req_str(record, "id", where),
        topic=req_str(record, "topic", where),
        stem=req_str(record, "stem", where),
        options=read_options(record, where),
        key=req_str(record, "key", where),
        sort_key=index,
        explanation=opt_str(record, "explanation", where),
        passage_id=opt_str(record, "passage_id", where),
        depends_on=opt_str(record, "depends_on", where),
        figure=read_figure(record.get("figure"), base, where),
        flags=opt_str_list(record, "flags", where),
        language=opt_str(record, "language", where),
    )
