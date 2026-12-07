"""Run summaries for the admin pages, in a fixed number of queries per call."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Fallback, GenerationItem, GenerationRun, Level, RunBankItem
from oplan_api.schemas.admin.runs import RunSummary
from oplan_api.services.timeutil import local_day

NEWEST_FIRST = (GenerationRun.started_at.desc(), GenerationRun.id.desc())


@dataclass(slots=True)
class RunCounts:
    generated: int = 0
    disagreements: int = 0
    fallbacks: int = 0
    bank_fills: int = 0


def run_counts(session: Session, run_ids: Sequence[str]) -> dict[str, RunCounts]:
    """Generated, disagreement, fallback and bank-fill counts per run (three queries)."""
    counts = {run_id: RunCounts() for run_id in run_ids}
    if not counts:
        return counts
    items = session.execute(
        select(
            GenerationItem.run_id,
            func.count(),
            func.count().filter(GenerationItem.agreed.is_(False)),
        )
        .where(GenerationItem.run_id.in_(run_ids))
        .group_by(GenerationItem.run_id)
    )
    for run_id, generated, disagreements in items:
        counts[run_id].generated = generated
        counts[run_id].disagreements = disagreements
    fallbacks = session.execute(
        select(Fallback.run_id, func.count())
        .where(Fallback.run_id.in_(run_ids))
        .group_by(Fallback.run_id)
    )
    for run_id, n in fallbacks:
        counts[run_id].fallbacks = n
    bank_fills = session.execute(
        select(RunBankItem.run_id, func.count())
        .where(RunBankItem.run_id.in_(run_ids))
        .group_by(RunBankItem.run_id)
    )
    for run_id, n in bank_fills:
        counts[run_id].bank_fills = n
    return counts


def level_slugs(session: Session) -> dict[int, str]:
    return {level_id: slug for level_id, slug in session.execute(select(Level.id, Level.slug))}


def run_summaries(
    session: Session, runs: Sequence[GenerationRun], tz: ZoneInfo
) -> list[RunSummary]:
    """One ``RunSummary`` per run, in the given order."""
    levels = level_slugs(session)
    counts = run_counts(session, [run.id for run in runs])
    return [
        RunSummary(
            id=run.id,
            level=levels[run.level_id],
            status=run.status,
            date=local_day(run.started_at, tz),
            started_at=run.started_at,
            finished_at=run.finished_at,
            counts_for_experiment=run.counts_for_experiment,
            llm1_model=run.llm1_model,
            llm2_model=run.llm2_model,
            generated=counts[run.id].generated,
            disagreements=counts[run.id].disagreements,
            fallbacks=counts[run.id].fallbacks,
            bank_fills=counts[run.id].bank_fills,
        )
        for run in runs
    ]


def latest_run(session: Session, tz: ZoneInfo) -> RunSummary | None:
    """The most recently started run, whatever its status."""
    run = session.scalar(select(GenerationRun).order_by(*NEWEST_FIRST).limit(1))
    return run_summaries(session, [run], tz)[0] if run is not None else None


def runs_done(session: Session) -> int:
    """Finished runs that count for Experiment 2."""
    return (
        session.scalar(
            select(func.count())
            .select_from(GenerationRun)
            .where(GenerationRun.status == "done", GenerationRun.counts_for_experiment)
        )
        or 0
    )
