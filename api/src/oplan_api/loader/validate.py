"""Checks the whole bank must pass before anything is written.

Every problem is collected, so one run reports them all.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass

from oplan_api.loader.errors import BankValidationError
from oplan_api.loader.shapes import BankFile, BankQuestion

LABELS = frozenset("ABCDE")
MIN_OPTIONS, MAX_OPTIONS = 2, 5
KEY_SOURCES = frozenset({"printed", "fixed"})
LANGUAGES = frozenset({"en", "fil"})


def find_problems(files: Sequence[BankFile]) -> list[str]:
    problems: list[str] = []
    question_files: dict[str, str] = {}
    passage_files: dict[str, str] = {}
    for bank_file in files:
        problems += _file_problems(bank_file)
        for passage in bank_file.passages:
            if passage.id in passage_files:
                problems.append(
                    f"{bank_file.rel_path}: passage {passage.id} is also in "
                    f"{passage_files[passage.id]}"
                )
            passage_files.setdefault(passage.id, bank_file.rel_path)
        for question in bank_file.questions:
            if question.id in question_files:
                problems.append(
                    f"{bank_file.rel_path}: question {question.id} is also in "
                    f"{question_files[question.id]}"
                )
            question_files.setdefault(question.id, bank_file.rel_path)
    return problems


def check_bank(files: Sequence[BankFile]) -> None:
    """Raise :class:`BankValidationError` listing every problem, if there are any."""
    problems = find_problems(files)
    if problems:
        raise BankValidationError(problems)


def _file_problems(bank_file: BankFile) -> list[str]:
    where = bank_file.rel_path
    problems: list[str] = []
    topic_slugs = [topic.slug for topic in bank_file.topics]
    if len(set(topic_slugs)) != len(topic_slugs):
        problems.append(f"{where}: a topic slug is listed twice")
    for passage in bank_file.passages:
        if passage.language is not None and passage.language not in LANGUAGES:
            problems.append(f"{where}: passage {passage.id} has unknown language")
    context = _FileContext(
        topics=set(topic_slugs),
        passages={passage.id for passage in bank_file.passages},
        questions={question.id: question for question in bank_file.questions},
        bank_subject=bank_file.bank_subject,
    )
    for question in bank_file.questions:
        problems += [f"{where}: {question.id}: {p}" for p in _question_problems(question, context)]
    problems += [f"{where}: {p}" for p in _cycles(context.questions)]
    return problems


@dataclass(frozen=True, slots=True)
class _FileContext:
    topics: set[str]
    passages: set[str]
    questions: dict[str, BankQuestion]
    bank_subject: str


def _question_problems(question: BankQuestion, context: _FileContext) -> list[str]:
    problems: list[str] = []
    labels = [option["label"] for option in question.options]
    if not MIN_OPTIONS <= len(labels) <= MAX_OPTIONS:
        problems.append(f"has {len(labels)} options (needs {MIN_OPTIONS} to {MAX_OPTIONS})")
    if not set(labels) <= LABELS or len(set(labels)) != len(labels):
        problems.append(f"option labels must be distinct letters A-E (got {', '.join(labels)})")
    if any(not option["text"].strip() for option in question.options):
        problems.append("has an option with no text")
    if question.key not in labels:
        problems.append(f"key {question.key!r} is not one of its option labels")
    if question.language is not None and question.language not in LANGUAGES:
        problems.append(f"unknown language {question.language!r}")
    if question.key_source not in KEY_SOURCES:
        problems.append(f"unknown key_source {question.key_source!r}")
    if question.topic not in context.topics:
        problems.append(f"topic {question.topic!r} is not in the file's topics")
    if question.subject is not None and question.subject != context.bank_subject:
        problems.append(f"subject {question.subject!r} differs from the file's")
    if question.passage_id is not None and question.passage_id not in context.passages:
        problems.append(f"passage {question.passage_id} is not in the same file")
    if question.depends_on is not None:
        if question.depends_on == question.id:
            problems.append("depends on itself")
        elif question.depends_on not in context.questions:
            problems.append(f"depends on {question.depends_on}, which is not in the same file")
    if question.figure is not None and not question.figure.path.is_file():
        problems.append(f"figure file not found: {question.figure.path.name}")
    return problems


def _cycles(questions: dict[str, BankQuestion]) -> list[str]:
    """Report each depends_on loop once (A -> B -> A)."""
    problems: list[str] = []
    cleared: set[str] = set()
    for start in questions:
        path: list[str] = []
        current: str | None = start
        while current is not None and current in questions and current not in cleared:
            if current in path:
                loop = path[path.index(current) :]
                problems.append(f"depends_on loop: {' -> '.join([*loop, current])}")
                break
            path.append(current)
            current = questions[current].depends_on
        cleared.update(path)
    return problems
