"""Text helpers shared by the student and admin sides."""

from __future__ import annotations

import re

# How much of a question stem a one-line preview shows.
SNIPPET_CHARS = 160

# A pipe table: a header row, a row of dashes, then the body rows.
_TABLE = re.compile(
    r"^[ \t]*\|.+\|[ \t]*\n[ \t]*\|(?:[ \t]*:?-+:?[ \t]*\|)+[ \t]*(?:\n[ \t]*\|.*\|[ \t]*)*$",
    re.MULTILINE,
)


def snippet(stem: str, limit: int = SNIPPET_CHARS) -> str:
    """The stem on one line, no tables or bold marks, cut at a word near ``limit`` characters."""
    text = re.sub(r"\s+", " ", _TABLE.sub("", stem).replace("**", "")).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0] or text[:limit]
    return cut.rstrip(" ,.;:") + "…"
