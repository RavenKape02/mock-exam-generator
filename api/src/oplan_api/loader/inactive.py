"""Questions the loader keeps in the database but never serves."""

from __future__ import annotations

from collections.abc import Iterable

from oplan_api.loader.shapes import BankFile, BankQuestion

LETTER_ONLY_REASON = "letter-only options with no figure"
UNUSABLE_REASON = "judged unusable as printed"

_UNUSABLE_FLAG = "judge: unusable"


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


def is_judged_unusable(question: BankQuestion) -> bool:
    """A reviewer flagged it ``judge: unusable as printed ...`` in the bank.

    To serve the question again, delete that flag from the bank file: the
    loader sets it inactive again on every load while the flag is there.
    """
    return any(flag.strip().lower().startswith(_UNUSABLE_FLAG) for flag in question.flags)


def inactive_reason(question: BankQuestion) -> str | None:
    """Why the question must not be served, or None. Letter-only wins when both apply."""
    if is_letter_only(question):
        return LETTER_ONLY_REASON
    if is_judged_unusable(question):
        return UNUSABLE_REASON
    return None


def mark_inactive(files: Iterable[BankFile]) -> dict[str, list[str]]:
    """Set unservable questions inactive with a reason. Returns their ids by reason."""
    marked: dict[str, list[str]] = {}
    for bank_file in files:
        for question in bank_file.questions:
            reason = inactive_reason(question)
            if reason is not None:
                question.status = "inactive"
                question.inactive_reason = reason
                marked.setdefault(reason, []).append(question.id)
    return marked
