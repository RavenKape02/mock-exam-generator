"""Catalog tables: the seeded levels and subjects, and their constraints."""

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import Level, Subject, Topic


def subject_slugs(session: Session, level_slug: str) -> list[tuple[str, str]]:
    rows = session.execute(
        select(Subject.slug, Subject.bank_slug)
        .join(Level, Level.id == Subject.level_id)
        .where(Level.slug == level_slug)
        .order_by(Subject.sort_order)
    )
    return [tuple(row) for row in rows]


def test_both_levels_are_seeded_in_order(db_session: Session) -> None:
    rows = db_session.execute(select(Level.slug, Level.is_open).order_by(Level.sort_order)).all()

    assert [tuple(row) for row in rows] == [("college", True), ("high_school", True)]


def test_college_subjects_follow_the_prototype_order(db_session: Session) -> None:
    assert subject_slugs(db_session, "college") == [
        ("math", "mathematics"),
        ("science", "science"),
        ("reading", "reading-comprehension"),
        ("language", "language-proficiency"),
    ]


def test_high_school_subjects_follow_the_prototype_order(db_session: Session) -> None:
    assert subject_slugs(db_session, "high_school") == [
        ("science", "science"),
        ("math", "mathematics"),
        ("english", "english"),
        ("abstract", "abstract-reasoning"),
    ]


def test_only_abstract_reasoning_is_figure_only_and_not_generatable(db_session: Session) -> None:
    rows = db_session.execute(
        select(Subject.slug).where(Subject.is_figure_only | ~Subject.is_generatable)
    ).scalars()

    assert list(rows) == ["abstract"]


def test_level_slug_must_be_known(db_session: Session) -> None:
    db_session.add(Level(slug="grad_school", name="x", exam_label="x", sort_order=3))

    with pytest.raises(IntegrityError, match="levels_slug_check"):
        db_session.flush()


def first_subject(session: Session, level_slug: str = "college") -> Subject:
    return session.execute(
        select(Subject)
        .join(Level, Level.id == Subject.level_id)
        .where(Level.slug == level_slug)
        .order_by(Subject.sort_order)
        .limit(1)
    ).scalar_one()


def test_a_topic_slug_is_unique_within_its_subject_only(db_session: Session) -> None:
    college = first_subject(db_session, "college")
    high_school = first_subject(db_session, "high_school")
    db_session.add_all(
        [
            Topic(subject_id=college.id, slug="made-up-topic", name="Made up", sort_order=1),
            Topic(subject_id=high_school.id, slug="made-up-topic", name="Made up", sort_order=1),
        ]
    )
    db_session.flush()

    db_session.add(Topic(subject_id=college.id, slug="made-up-topic", name="Again", sort_order=2))
    with pytest.raises(IntegrityError, match="topics_subject_id_slug_key"):
        db_session.flush()
