"""The common shape both bank formats are read into.

College files (``UPCAT/bank``) and high-school files (``_staging/<book>``)
differ in their keys; the readers turn both into these records, so the later
steps (normalize, validate, upsert) handle one shape only.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

# Bank file subject slug -> the app's subject slug (subjects.slug). Others stay.
APP_SUBJECT_SLUGS = {
    "mathematics": "math",
    "reading-comprehension": "reading",
    "language-proficiency": "language",
    "abstract-reasoning": "abstract",
}


def app_subject_slug(bank_slug: str) -> str:
    return APP_SUBJECT_SLUGS.get(bank_slug, bank_slug)


@dataclass(frozen=True, slots=True)
class FigureUse:
    """A question's figure: the image file and the alt text this question gives it."""

    path: Path  # absolute path of the image file
    alt: str | None

    @property
    def figure_id(self) -> str:
        """The figure's id: the file's basename without its extension."""
        return self.path.stem


@dataclass(frozen=True, slots=True)
class BankTopic:
    slug: str
    name: str


@dataclass(frozen=True, slots=True)
class BankPassage:
    id: str
    text: str
    title: str | None = None
    language: str | None = None  # NULL when the file does not say (college)


@dataclass(slots=True)
class BankQuestion:
    """One question in the common shape. ``sort_key`` is its order in the file."""

    id: str
    topic: str
    stem: str
    options: list[dict[str, str]]
    key: str
    sort_key: int
    key_source: str = "printed"
    explanation: str | None = None
    passage_id: str | None = None
    depends_on: str | None = None
    figure: FigureUse | None = None
    section: str | None = None
    subsection: str | None = None
    printed_number: int | None = None
    page: int | None = None
    topic_hint: str | None = None
    stimulus_note: str | None = None
    flags: list[str] = field(default_factory=list)
    # The question's own subject, when the file states one (high school only).
    subject: str | None = None
    # 'en' or 'fil'. The bank's own key when read; assign_languages sets the final value.
    language: str | None = None
    status: str = "active"
    inactive_reason: str | None = None


@dataclass(frozen=True, slots=True)
class SourceMeta:
    """What a high-school file says about its book."""

    title: str | None = None
    publisher: str | None = None
    kind: str | None = None
    file: str | None = None


@dataclass(slots=True)
class BankFile:
    """One subject file of one source, in the common shape."""

    path: Path  # absolute
    rel_path: str  # relative to BANK_DIR, with forward slashes
    level: str
    source: str
    bank_subject: str  # the file's slug, e.g. 'mathematics'
    topics: list[BankTopic]
    passages: list[BankPassage]
    questions: list[BankQuestion]
    directions: dict[str, str] = field(default_factory=dict)
    source_meta: SourceMeta | None = None

    @property
    def subject(self) -> str:
        """The app's subject slug, e.g. 'math'."""
        return app_subject_slug(self.bank_subject)
