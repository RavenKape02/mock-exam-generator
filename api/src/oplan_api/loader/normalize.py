"""Clean-ups applied after reading and before validating."""

from __future__ import annotations

import re
from collections.abc import Iterable

from oplan_api.loader.shapes import BankFile

BOLD = re.compile(r"\*\*(.+?)\*\*", re.DOTALL)
SAYS_UNDERLINED = re.compile(r"\bunderlin", re.IGNORECASE)


def underline_bold(stem: str) -> str:
    """Turn ``**x**`` into ``<u>x</u>`` when the stem talks about underlined words.

    The college files mark underlined words with Markdown bold. Only stems that
    say "underlined" are rewritten, because elsewhere ``**`` means real bold.
    """
    if not SAYS_UNDERLINED.search(stem):
        return stem
    return BOLD.sub(r"<u>\1</u>", stem)


def blank_to_none(text: str | None) -> str | None:
    """``None`` for a missing or whitespace-only string, else the string unchanged.

    A blank explanation is stored as NULL, so "has an explanation" is simply
    ``explanation IS NOT NULL`` everywhere (admin edits save blanks the same way).
    """
    if text is None or not text.strip():
        return None
    return text


def normalize_files(files: Iterable[BankFile]) -> None:
    """Normalize every file in place."""
    for bank_file in files:
        for question in bank_file.questions:
            question.explanation = blank_to_none(question.explanation)
            if bank_file.level == "college":
                question.stem = underline_bold(question.stem)
