"""Questions the loader keeps in the database but never serves."""

from __future__ import annotations

from collections.abc import Iterable

from oplan_api.loader.shapes import BankFile, BankQuestion

LETTER_ONLY_REASON = "letter-only options with no figure"


def is_letter_only(question: BankQuestion) -> bool:
    """Every option's text is just its label ('A', 'B', ...), with nothing to read it against.

    Such options only make sense next to a figure, or with underlined parts
    of the stem (``<u>``) that the letters point at.
    """
    return (
        all(option["text"].strip() == option["label"] for option in question.options)
        and question.figure is None
        and "<u>" not in question.stem
    )


def mark_inactive(files: Iterable[BankFile]) -> list[str]:
    """Set letter-only questions inactive with a reason. Returns their ids."""
    marked = []
    for bank_file in files:
        for question in bank_file.questions:
            if is_letter_only(question):
                question.status = "inactive"
                question.inactive_reason = LETTER_ONLY_REASON
                marked.append(question.id)
    return marked
