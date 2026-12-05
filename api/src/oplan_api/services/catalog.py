"""Reading the catalog (levels, subjects, active topics) in display order."""

from __future__ import annotations

from collections import defaultdict

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Level, Subject, Topic
from oplan_api.models.users import QUESTION_COUNTS
from oplan_api.schemas.catalog import Catalog, CatalogLevel, CatalogSubject, CatalogTopic


def load_catalog(session: Session, settings: Settings) -> Catalog:
    """Every level with its subjects and active topics, each sorted by ``sort_order``.

    Three small queries, not one per level or subject. Inactive topics are left
    out; a level that is not open is still listed (the UI shows "coming soon").
    """
    levels = session.scalars(select(Level).order_by(Level.sort_order, Level.id)).all()
    subjects = session.scalars(select(Subject).order_by(Subject.sort_order, Subject.id)).all()
    topics = session.scalars(
        select(Topic).where(Topic.is_active).order_by(Topic.sort_order, Topic.name, Topic.id)
    ).all()

    topics_by_subject: defaultdict[int, list[CatalogTopic]] = defaultdict(list)
    for topic in topics:
        topics_by_subject[topic.subject_id].append(CatalogTopic(slug=topic.slug, name=topic.name))

    subjects_by_level: defaultdict[int, list[CatalogSubject]] = defaultdict(list)
    for subject in subjects:
        subjects_by_level[subject.level_id].append(
            CatalogSubject(
                slug=subject.slug,
                name=subject.name,
                short=subject.short_name,
                is_figure_only=subject.is_figure_only,
                topics=topics_by_subject[subject.id],
            )
        )

    return Catalog(
        levels=[
            CatalogLevel(
                slug=level.slug,
                name=level.name,
                is_open=level.is_open,
                subjects=subjects_by_level[level.id],
            )
            for level in levels
        ],
        question_counts=list(QUESTION_COUNTS),
        daily_limit=settings.daily_limit,
        minutes_per_question=settings.minutes_per_question,
    )
