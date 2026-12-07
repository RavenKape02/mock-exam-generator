"""Upload objects to R2 with ``wrangler r2 object put``.

There are no R2 S3 keys: the owner's laptop is logged in to wrangler, and the
loader shells out to it. ``--remote`` is required, because without it
wrangler writes to its local simulator and nothing reaches the bucket.
"""

from __future__ import annotations

import os
import shlex
import shutil
import subprocess
import tempfile
from collections.abc import Callable, Sequence
from dataclasses import dataclass, field
from pathlib import Path

from oplan_api.loader.images import FigureError

CACHE_CONTROL = "public, max-age=31536000, immutable"
UPLOAD_TIMEOUT_SECONDS = 180
ERROR_TAIL_LINES = 5

Runner = Callable[[Sequence[str]], subprocess.CompletedProcess[str]]
Which = Callable[[str], str | None]


def split_configured(configured: str) -> list[str]:
    """Split ``WRANGLER_BIN`` into a program and its arguments.

    A value that names an existing file is one program, even with spaces in
    its path (``C:/Program Files/...``). Otherwise it is split like a shell
    would. On Windows ``shlex`` runs in non-POSIX mode, which keeps the quotes
    around a quoted token, so those are removed here.
    """
    whole = configured.strip().strip('"')
    if Path(whole).is_file():
        return [whole]
    parts = shlex.split(configured, posix=os.name != "nt")
    return [p[1:-1] if len(p) >= 2 and p[0] == p[-1] == '"' else p for p in parts]


def wrangler_command(configured: str | None = None, which: Which | None = None) -> list[str]:
    """How to start wrangler: ``WRANGLER_BIN``, else ``wrangler`` on PATH, else ``bunx wrangler``.

    ``WRANGLER_BIN`` may hold a command with arguments (``bunx wrangler``).
    ``shutil.which`` resolves each program, which on Windows also finds the
    ``.cmd`` and ``.exe`` shims that ``subprocess`` would otherwise miss.

    ``bunx`` always runs as ``bun x``: on Windows ``shutil.which`` returns
    ``bunx.EXE``, and bun does not recognise that upper-case name as bunx.
    """
    which = which or shutil.which
    given = bool(configured and configured.strip())
    if given:
        program, *rest = split_configured(configured or "")
    elif found := which("wrangler"):
        return [found]
    else:
        program, rest = "bunx", ["wrangler"]
    if program == "bunx" and (bun := which("bun")):
        return [bun, "x", *rest]
    if resolved := which(program):
        return [resolved, *rest]
    if given:
        return [program, *rest]  # used as given; a bad path fails clearly on the first upload
    raise FigureError("wrangler was not found: install it, or set WRANGLER_BIN")


def run_command(args: Sequence[str]) -> subprocess.CompletedProcess[str]:
    """Run a command without a shell or a terminal, capturing its output."""
    return subprocess.run(
        list(args),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        stdin=subprocess.DEVNULL,
        timeout=UPLOAD_TIMEOUT_SECONDS,
        check=False,
    )


def _tail(output: str) -> str:
    lines = [line.strip() for line in output.splitlines() if line.strip()]
    return " | ".join(lines[-ERROR_TAIL_LINES:]) or "no output"


@dataclass(slots=True)
class WranglerUploader:
    """Puts bytes into one bucket, one object per call. Safe to call from several threads."""

    command: list[str]
    bucket: str
    run: Runner = field(default=run_command)

    def put_args(self, key: str, file: Path, content_type: str) -> list[str]:
        return [
            *self.command,
            "r2",
            "object",
            "put",
            f"{self.bucket}/{key}",
            "--file",
            str(file),
            "--content-type",
            content_type,
            "--cache-control",
            CACHE_CONTROL,
            "--remote",
        ]

    def put(self, key: str, data: bytes, content_type: str) -> None:
        """Upload ``data`` as ``key``. Raises :class:`FigureError` if wrangler fails."""
        with tempfile.TemporaryDirectory(prefix="oplan-figure-") as folder:
            file = Path(folder) / Path(key).name
            file.write_bytes(data)
            try:
                result = self.run(self.put_args(key, file, content_type))
            except (OSError, subprocess.SubprocessError) as exc:
                raise FigureError(f"wrangler could not upload {key} ({exc})") from None
        if result.returncode != 0:
            detail = _tail(result.stderr or result.stdout or "")
            raise FigureError(
                f"wrangler could not upload {key} (exit {result.returncode}): {detail}"
            )
