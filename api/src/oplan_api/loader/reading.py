"""Read every file the manifest lists, choosing the reader by level."""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path

from oplan_api.loader.manifest import Manifest, SourceEntry
from oplan_api.loader.read_college import read_college_file
from oplan_api.loader.read_hs import read_hs_file
from oplan_api.loader.shapes import BankFile

Reader = Callable[[Path, str, str], BankFile]
READERS: dict[str, Reader] = {"college": read_college_file, "high_school": read_hs_file}


def read_source(entry: SourceEntry, bank_dir: Path) -> list[BankFile]:
    reader = READERS[entry.level]
    return [
        reader(path, path.relative_to(bank_dir).as_posix(), entry.slug)
        for path in entry.paths(bank_dir)
    ]


def read_bank(manifest: Manifest, bank_dir: Path) -> list[BankFile]:
    """Every listed file, in manifest order."""
    return [file for entry in manifest.sources for file in read_source(entry, bank_dir)]
