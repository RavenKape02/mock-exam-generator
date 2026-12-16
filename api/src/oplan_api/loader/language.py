"""Each question's language, which the app sends as ``lang`` for screen readers."""

from __future__ import annotations

from collections.abc import Iterable

from oplan_api.loader.shapes import BankFile, BankQuestion

DEFAULT_LANGUAGE = "en"
FILIPINO = "fil"
FILIPINO_TOPIC_PREFIX = "filipino-"


def question_language(question: BankQuestion, passage_language: str | None) -> str:
    """The first that applies: the question's own ``language`` key, its
    passage's language, ``fil`` for a ``filipino-*`` topic, else ``en``.

    A stem that mixes an English instruction with Filipino sentences counts as
    Filipino; the bank sets ``"language": "en"`` on one that is mostly English.
    """
    if question.language is not None:
        return question.language
    if passage_language is not None:
        return passage_language
    if question.topic.startswith(FILIPINO_TOPIC_PREFIX):
        return FILIPINO
    return DEFAULT_LANGUAGE


def assign_languages(files: Iterable[BankFile]) -> None:
    """Set every question's final language in place (run after reading)."""
    for bank_file in files:
        passages = {passage.id: passage.language for passage in bank_file.passages}
        for question in bank_file.questions:
            passage_language = passages.get(question.passage_id) if question.passage_id else None
            question.language = question_language(question, passage_language)
