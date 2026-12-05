"""The runs page and one run's page: per-topic rows and the flagged questions."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import GenerationItem, GenerationRun, Subject, Topic
from oplan_api.schemas.admin.runs import Run, RunDetail, RunList, RunTopicRow
from oplan_api.services.admin.question_view import load_admin_questions
from oplan_api.services.admin.runs import NEWEST_FIRST, run_summaries, runs_done


def run_rows(session: Session, run_ids: Sequence[str]) -> dict[str, list[RunTopicRow]]:
    """Per-topic counts for each run, in subject and topic order (one query)."""
    rows: dict[str, list[RunTopicRow]] = defaultdict(list)
    if not run_ids:
        return rows
    result = session.execute(
        select(
            GenerationItem.run_id,
            Subject.slug,
            Topic.slug,
            Topic.name,
            func.count(),
            func.count().filter(GenerationItem.agreed),
        )
        .join(Subject, Subject.id == GenerationItem.subject_id)
        .join(Topic, Topic.id == GenerationItem.topic_id)
        .where(GenerationItem.run_id.in_(run_ids))
        .group_by(
            GenerationItem.run_id,
            Subject.slug,
            Subject.sort_order,
            Subject.id,
            Topic.slug,
            Topic.name,
            Topic.sort_order,
            Topic.id,
        )
        .order_by(GenerationItem.run_id, Subject.sort_order, Subject.id, Topic.sort_order, Topic.id)
    )
    for run_id, subject, topic, name, generated, agreed in result:
        rows[run_id].append(
            RunTopicRow(
                subject=subject,
                topic=topic,
                name=name,
                generated=generated,
                agreed=agreed,
                replaced=generated - agreed,
            )
        )
    return rows


def disagreement_ids(session: Session, run_ids: Sequence[str]) -> dict[str, list[str]]:
    """The generated question ids LLM 2 disagreed with, per run, by id (one query)."""
    ids: dict[str, list[str]] = defaultdict(list)
    if not run_ids:
        return ids
    result = session.execute(
        select(GenerationItem.run_id, GenerationItem.question_id)
        .where(GenerationItem.run_id.in_(run_ids), GenerationItem.agreed.is_(False))
        .order_by(GenerationItem.run_id, GenerationItem.question_id)
    )
    for run_id, question_id in result:
        ids[run_id].append(question_id)
    return ids


def full_runs(session: Session, runs: Sequence[GenerationRun], settings: Settings) -> list[Run]:
    run_ids = [run.id for run in runs]
    rows = run_rows(session, run_ids)
    flagged = disagreement_ids(session, run_ids)
    return [
        Run(**dict(summary), rows=rows[summary.id], disagreement_ids=flagged[summary.id])
        for summary in run_summaries(session, runs, settings.tz)
    ]


def list_runs(session: Session, settings: Settings) -> RunList:
    """Every run, newest first. Runs are few (about a hundred), so there is no paging."""
    runs = list(session.scalars(select(GenerationRun).order_by(*NEWEST_FIRST)))
    return RunList(
        runs=full_runs(session, runs, settings),
        runs_planned=settings.runs_planned,
        runs_done=runs_done(session),
    )


def run_detail(session: Session, run_id: str, settings: Settings) -> RunDetail | None:
    """One run with its flagged questions as ``AdminQuestion``s, or None."""
    run = session.get(GenerationRun, run_id)
    if run is None:
        return None
    (full,) = full_runs(session, [run], settings)
    questions = load_admin_questions(session, full.disagreement_ids, settings.figures_base_url)
    return RunDetail(**dict(full), disagreement_questions=questions)
