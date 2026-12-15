"""Which level, subjects and (for practice) topic an exam covers, and how it is built."""

from __future__ import annotations

import uuid
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSection, Level, Subject, Topic


class ScopeError(Exception):
    """The requested level or subject cannot be used. ``code`` is the API error code."""

    def __init__(self, code: str, message: str) -> None:
        self.code = code
        self.message = message
        super().__init__(message)


@dataclass(frozen=True, slots=True)
class ExamScope:
    """A level and the subjects of an exam, in section (``sort_order``) order."""

    level: Level
    type: str  # 'full' | 'subject'
    subjects: list[Subject]

    @property
    def subject(self) -> Subject | None:
        """The one subject of a one-subject exam, else None."""
        return self.subjects[0] if self.type == "subject" else None


def resolve_scope(
    session: Session, level_slug: str, exam_type: str, subject_slug: str | None
) -> ExamScope:
    """Every subject of the level for a full exam, or just the named one.

    Raises ``ScopeError`` with ``level_closed`` for a level marked coming soon,
    or ``validation`` for a level or subject that does not exist.
    """
    level = session.scalar(select(Level).where(Level.slug == level_slug))
    if level is None:
        raise ScopeError("validation", "That level does not exist.")
    if not level.is_open:
        raise ScopeError("level_closed", "This level is not open yet.")
    in_level = select(Subject).where(Subject.level_id == level.id)
    subjects = list(session.scalars(in_level.order_by(Subject.sort_order, Subject.id)))
    if exam_type == "subject":
        subjects = [s for s in subjects if s.slug == subject_slug]
        if not subjects:
            raise ScopeError("validation", "That subject is not part of this level.")
    return ExamScope(level=level, type=exam_type, subjects=subjects)


def resolve_topic(session: Session, subject: Subject, slug: str) -> Topic:
    """The active topic ``slug`` of ``subject``.

    Raises ``ScopeError`` with ``validation`` when the subject has no such topic
    or the topic is switched off.
    """
    topic = session.scalar(
        select(Topic).where(Topic.subject_id == subject.id, Topic.slug == slug, Topic.is_active)
    )
    if topic is None:
        raise ScopeError("validation", "That topic is not part of this subject.")
    return topic


def resolve_from_exam(
    session: Session, user_id: str, exam_id: uuid.UUID, scope: ExamScope
) -> tuple[ExamScope, Exam]:
    """The user's done exam ``exam_id``, and ``scope`` narrowed to that exam's subjects.

    A mistakes practice retries one exam's mistakes: its subjects are the exam's
    sections, kept to the one subject the request names, if any. Raises
    ``ScopeError`` with ``not_found`` when ``exam_id`` is not the user's own done
    exam (in progress, abandoned or someone else's all read as missing), and
    ``validation`` when it is from another level or lacks the named subject.
    """
    exam = session.scalar(
        select(Exam).where(Exam.id == exam_id, Exam.user_id == user_id, Exam.status == "done")
    )
    if exam is None:
        raise ScopeError("not_found", "We could not find that exam.")
    if exam.level_id != scope.level.id:
        raise ScopeError("validation", "That exam is from another level.")
    sections = set(
        session.scalars(select(ExamSection.subject_id).where(ExamSection.exam_id == exam.id))
    )
    subjects = [s for s in scope.subjects if s.id in sections]
    if not subjects:
        raise ScopeError("validation", "That subject is not part of that exam.")
    return ExamScope(level=scope.level, type=scope.type, subjects=subjects), exam


@dataclass(frozen=True, slots=True)
class ExamSpec:
    """Everything needed to build and save one exam: a mock or a practice session.

    For practice ``per_subject`` is the total (a fresh practice has one subject),
    ``timed`` is always false and ``source`` is set. ``topic`` keeps a fresh
    practice to one topic; ``from_exam`` is the exam a mistakes practice retries.
    """

    scope: ExamScope
    per_subject: int
    timed: bool
    mode: str = "mock"  # 'mock' | 'practice'
    source: str | None = None  # 'fresh' | 'mistakes'; practice only
    topic: Topic | None = None
    from_exam: Exam | None = None

    @property
    def charges_limit(self) -> bool:
        """Whether starting it takes from today's question limit.

        Everything does except retrying mistakes: those keys were already shown.
        """
        return not (self.mode == "practice" and self.source == "mistakes")
