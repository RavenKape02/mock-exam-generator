"""The catalog: levels, subjects, topics, sources and their sections."""

from __future__ import annotations

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    Identity,
    Integer,
    SmallInteger,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base


class Level(Base):
    """An entrance-exam level: ``college`` or ``high_school``."""

    __tablename__ = "levels"
    __table_args__ = (CheckConstraint("slug IN ('college', 'high_school')", name="slug"),)

    id: Mapped[int] = mapped_column(SmallInteger, Identity(always=True), primary_key=True)
    slug: Mapped[str] = mapped_column(Text, unique=True)
    name: Mapped[str] = mapped_column(Text)
    # 'UPCAT' | 'PSHS NCE': for the admin pages and the paper only, never shown to students.
    exam_label: Mapped[str] = mapped_column(Text)
    sort_order: Mapped[int] = mapped_column(SmallInteger)
    # False shows the level as "coming soon".
    is_open: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))


class Subject(Base):
    """A subject of one level. ``slug`` is the app's name, ``bank_slug`` the bank file's."""

    __tablename__ = "subjects"
    __table_args__ = (
        UniqueConstraint("level_id", "slug"),
        UniqueConstraint("level_id", "bank_slug"),
    )

    id: Mapped[int] = mapped_column(SmallInteger, Identity(always=True), primary_key=True)
    level_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("levels.id"))
    slug: Mapped[str] = mapped_column(Text)
    bank_slug: Mapped[str] = mapped_column(Text)
    name: Mapped[str] = mapped_column(Text)
    short_name: Mapped[str] = mapped_column(Text)
    sort_order: Mapped[int] = mapped_column(SmallInteger)
    # Abstract reasoning: every question is a figure, and none can be generated.
    is_figure_only: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    is_generatable: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))


class Topic(Base):
    """A topic of one subject. The bank loader upserts these; they are data, not migrations."""

    __tablename__ = "topics"
    __table_args__ = (
        UniqueConstraint("subject_id", "slug"),
        # Target of the composite foreign key from questions (topic must match subject).
        UniqueConstraint("id", "subject_id"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(always=True), primary_key=True)
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    slug: Mapped[str] = mapped_column(Text)
    name: Mapped[str] = mapped_column(Text)
    sort_order: Mapped[int] = mapped_column(SmallInteger)
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))


class Source(Base):
    """One reviewer book in the bank, e.g. ``upcat`` or ``pisay1``."""

    __tablename__ = "sources"

    id: Mapped[int] = mapped_column(Integer, Identity(always=True), primary_key=True)
    slug: Mapped[str] = mapped_column(Text, unique=True)
    level_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("levels.id"))
    title: Mapped[str | None] = mapped_column(Text)
    publisher: Mapped[str | None] = mapped_column(Text)
    kind: Mapped[str | None] = mapped_column(Text)  # 'commercial', 'free', ...
    file: Mapped[str | None] = mapped_column(Text)


class Section(Base):
    """A part of a source for one subject, with its printed directions (if any)."""

    __tablename__ = "sections"
    __table_args__ = (UniqueConstraint("source_id", "subject_id", "code"),)

    id: Mapped[int] = mapped_column(Integer, Identity(always=True), primary_key=True)
    source_id: Mapped[int] = mapped_column(Integer, ForeignKey("sources.id"))
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    code: Mapped[str] = mapped_column(Text)
    directions: Mapped[str | None] = mapped_column(Text)
