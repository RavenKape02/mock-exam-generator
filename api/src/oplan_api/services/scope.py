"""Which level and subjects an exam covers."""

from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Level, Subject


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
