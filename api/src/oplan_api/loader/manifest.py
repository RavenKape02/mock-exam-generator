"""Which bank files to load, as paths relative to ``BANK_DIR``.

The default manifest below names books and subject files only, never content.
A ``bank.toml`` in ``BANK_DIR`` replaces it, so the bank can move (for example
out of ``_staging``) without a code change. Its shape::

    [[source]]
    slug = "upcat"
    level = "college"
    dir = "UPCAT/bank"
    files = ["mathematics.json", "science.json"]

Anything not listed (``needs_visual.json``, ``parts/``, ``keys/``, other
books) is never read.
"""

from __future__ import annotations

import tomllib
from dataclasses import dataclass
from pathlib import Path, PurePosixPath, PureWindowsPath
from typing import Any

from oplan_api.loader.errors import LoaderError

MANIFEST_FILE = "bank.toml"
LEVELS = ("college", "high_school")

COLLEGE_FILES = (
    "mathematics.json",
    "science.json",
    "reading-comprehension.json",
    "language-proficiency.json",
)
HIGH_SCHOOL_FILES = (
    "mathematics.json",
    "science.json",
    "english.json",
    "abstract-reasoning.json",
)
HIGH_SCHOOL_BOOKS = ("pisay1", "pisay2", "pisay4", "pisay5", "mbb")


@dataclass(frozen=True, slots=True)
class SourceEntry:
    """One book: its slug, level, folder (relative to ``BANK_DIR``) and subject files."""

    slug: str
    level: str
    dir: PurePosixPath
    files: tuple[str, ...]

    def paths(self, bank_dir: Path) -> list[Path]:
        """Absolute paths of this book's files."""
        return [bank_dir.joinpath(*self.dir.parts, name) for name in self.files]


@dataclass(frozen=True, slots=True)
class Manifest:
    sources: tuple[SourceEntry, ...]
    origin: str  # "default" or the bank.toml path, for the report

    def only(self, level: str | None) -> Manifest:
        """The same manifest limited to one level (``None`` keeps every level)."""
        if level is None:
            return self
        return Manifest(tuple(s for s in self.sources if s.level == level), self.origin)


def default_manifest() -> Manifest:
    sources = [SourceEntry("upcat", "college", PurePosixPath("UPCAT/bank"), COLLEGE_FILES)]
    sources += [
        SourceEntry(book, "high_school", PurePosixPath("_staging", book), HIGH_SCHOOL_FILES)
        for book in HIGH_SCHOOL_BOOKS
    ]
    return Manifest(tuple(sources), "default")


def load_manifest(bank_dir: Path) -> Manifest:
    """``bank_dir/bank.toml`` if it exists, else the default manifest."""
    path = bank_dir / MANIFEST_FILE
    if not path.is_file():
        return default_manifest()
    try:
        data = tomllib.loads(path.read_text(encoding="utf-8"))
    except (tomllib.TOMLDecodeError, UnicodeDecodeError) as exc:
        raise LoaderError(f"{MANIFEST_FILE} is not valid TOML: {exc}") from None
    return parse_manifest(data, origin=str(path))


def parse_manifest(data: dict[str, Any], origin: str) -> Manifest:
    entries = data.get("source")
    if not isinstance(entries, list) or not entries:
        raise LoaderError(f"{MANIFEST_FILE} needs at least one [[source]] table")
    sources = tuple(_parse_source(entry, index) for index, entry in enumerate(entries, 1))
    slugs = [s.slug for s in sources]
    duplicates = sorted({slug for slug in slugs if slugs.count(slug) > 1})
    if duplicates:
        raise LoaderError(f"{MANIFEST_FILE} lists a source twice: {', '.join(duplicates)}")
    return Manifest(sources, origin)


def _parse_source(entry: object, index: int) -> SourceEntry:
    where = f"{MANIFEST_FILE} [[source]] #{index}"
    if not isinstance(entry, dict):
        raise LoaderError(f"{where} must be a table")
    slug, level, folder, files = (entry.get(k) for k in ("slug", "level", "dir", "files"))
    if not isinstance(slug, str) or not slug:
        raise LoaderError(f"{where} needs a slug")
    if level not in LEVELS:
        raise LoaderError(f"{where} ({slug}): level must be one of {', '.join(LEVELS)}")
    if not isinstance(folder, str) or not folder:
        raise LoaderError(f"{where} ({slug}) needs a dir")
    if not isinstance(files, list) or not files or not all(isinstance(f, str) for f in files):
        raise LoaderError(f"{where} ({slug}) needs a non-empty files list")
    if not _stays_inside(folder):
        raise LoaderError(f"{where} ({slug}): dir must be relative to BANK_DIR")
    if not all(_stays_inside(name) for name in files):
        raise LoaderError(f"{where} ({slug}): files must stay inside dir")
    return SourceEntry(slug, level, PurePosixPath(folder.replace("\\", "/")), tuple(files))


def _stays_inside(relative: str) -> bool:
    """No drive, root or ``..``: joining it to a folder cannot leave that folder.

    Checked with Windows rules as well, because ``D:/x`` is not absolute to
    :class:`PurePosixPath`, yet joining it on Windows leaves ``BANK_DIR``.
    """
    path = PureWindowsPath(relative)
    return not path.anchor and ".." not in path.parts
