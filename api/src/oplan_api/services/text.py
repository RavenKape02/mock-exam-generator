"""Text helpers shared by the student and admin sides."""

from __future__ import annotations

import re

# How much of a question stem a one-line preview shows.
SNIPPET_CHARS = 160


def snippet(stem: str, limit: int = SNIPPET_CHARS) -> str:
    """The stem on one line without bold marks, cut at a word near ``limit`` characters."""
    text = re.sub(r"\s+", " ", stem.replace("**", "")).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0] or text[:limit]
    return cut.rstrip(" ,.;:") + "…"
