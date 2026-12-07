"""Finding wrangler and calling ``wrangler r2 object put`` (no real process runs)."""

import subprocess
from collections.abc import Sequence
from pathlib import Path

import pytest

from oplan_api.loader.images import FigureError
from oplan_api.loader.wrangler import (
    CACHE_CONTROL,
    WranglerUploader,
    split_configured,
    wrangler_command,
)


def _which(found: dict[str, str]):
    return lambda name: found.get(name)


def test_wrangler_bin_wins() -> None:
    which = _which({"wrangler": "/bin/wrangler", "my-wrangler": "/opt/my-wrangler"})
    assert wrangler_command("my-wrangler", which) == ["/opt/my-wrangler"]


def test_wrangler_bin_can_carry_arguments() -> None:
    which = _which({"npx": "/usr/bin/npx"})
    assert wrangler_command("npx wrangler", which) == ["/usr/bin/npx", "wrangler"]


def test_bunx_runs_as_bun_x() -> None:
    # On Windows which() gives bunx.EXE, a name bun does not treat as bunx.
    which = _which({"bunx": "C:/bun/bunx.EXE", "bun": "C:/bun/bun.EXE"})
    assert wrangler_command("bunx wrangler", which) == ["C:/bun/bun.EXE", "x", "wrangler"]
    assert wrangler_command(None, which) == ["C:/bun/bun.EXE", "x", "wrangler"]


def test_wrangler_bin_not_on_path_is_used_as_given() -> None:
    assert wrangler_command("/somewhere/wrangler", _which({})) == ["/somewhere/wrangler"]


def test_wrangler_on_path_comes_next() -> None:
    which = _which({"wrangler": "/bin/wrangler", "bunx": "/bin/bunx"})
    assert wrangler_command(None, which) == ["/bin/wrangler"]
    assert wrangler_command("  ", which) == ["/bin/wrangler"]


def test_bunx_is_the_last_resort() -> None:
    assert wrangler_command(None, _which({"bunx": "/bin/bunx"})) == ["/bin/bunx", "wrangler"]
    assert wrangler_command(None, _which({"bun": "/bin/bun"})) == ["/bin/bun", "x", "wrangler"]


def test_no_wrangler_at_all() -> None:
    with pytest.raises(FigureError, match="WRANGLER_BIN"):
        wrangler_command(None, _which({}))


class FakeRun:
    """Records each command and the uploaded file's bytes, then answers with ``returncode``."""

    def __init__(self, returncode: int = 0, stderr: str = "") -> None:
        self.returncode = returncode
        self.stderr = stderr
        self.calls: list[list[str]] = []
        self.files: list[bytes] = []

    def __call__(self, args: Sequence[str]) -> subprocess.CompletedProcess[str]:
        args = list(args)
        self.calls.append(args)
        self.files.append(Path(args[args.index("--file") + 1]).read_bytes())
        return subprocess.CompletedProcess(args, self.returncode, "", self.stderr)


def test_put_runs_wrangler_with_remote_and_cache_headers() -> None:
    run = FakeRun()
    uploader = WranglerUploader(["/bin/bunx", "wrangler"], "made-up-bucket", run)
    uploader.put("college/upcat/c-1-0123abcd.webp", b"webp bytes", "image/webp")
    (args,) = run.calls
    assert args[:6] == [
        "/bin/bunx",
        "wrangler",
        "r2",
        "object",
        "put",
        "made-up-bucket/college/upcat/c-1-0123abcd.webp",
    ]
    assert args[args.index("--content-type") + 1] == "image/webp"
    assert args[args.index("--cache-control") + 1] == CACHE_CONTROL
    assert args[-1] == "--remote"
    assert run.files == [b"webp bytes"]
    assert not Path(args[args.index("--file") + 1]).exists()  # the temp file is gone


def test_a_failed_put_raises_with_wrangler_output() -> None:
    run = FakeRun(returncode=1, stderr="lots of noise\n\nX [ERROR] Not logged in.\n")
    uploader = WranglerUploader(["wrangler"], "made-up-bucket", run)
    with pytest.raises(FigureError, match=r"exit 1.*Not logged in"):
        uploader.put("college/upcat/c-1-0123abcd.webp", b"x", "image/webp")


def test_a_wrangler_that_cannot_start_raises() -> None:
    def run(_args: Sequence[str]) -> subprocess.CompletedProcess[str]:
        raise FileNotFoundError("no such program")

    uploader = WranglerUploader(["wrangler"], "made-up-bucket", run)
    with pytest.raises(FigureError, match="no such program"):
        uploader.put("college/upcat/c-1-0123abcd.webp", b"x", "image/webp")


def test_wrangler_bin_path_with_spaces_is_one_program(tmp_path: Path) -> None:
    program = tmp_path / "Program Files" / "wrangler.cmd"
    program.parent.mkdir()
    program.write_text("made-up shim")
    for configured in (str(program), f'"{program}"'):
        assert wrangler_command(configured, _which({})) == [str(program)]


def test_split_configured_drops_quotes_around_tokens() -> None:
    assert split_configured('"/not/a/real file/npx" wrangler') == [
        "/not/a/real file/npx",
        "wrangler",
    ]
