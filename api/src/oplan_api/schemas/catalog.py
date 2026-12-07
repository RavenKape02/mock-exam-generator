"""The catalog: levels, their subjects and topics, and the exam options."""

from __future__ import annotations

from oplan_api.schemas.base import ApiModel


class CatalogTopic(ApiModel):
    slug: str
    name: str


class CatalogSubject(ApiModel):
    slug: str
    name: str
    short: str
    is_figure_only: bool
    topics: list[CatalogTopic]


class CatalogLevel(ApiModel):
    slug: str
    name: str
    is_open: bool
    subjects: list[CatalogSubject]


class Catalog(ApiModel):
    """Everything the new-exam page needs to offer choices, in display order."""

    levels: list[CatalogLevel]
    question_counts: list[int]
    daily_limit: int
    minutes_per_question: float
