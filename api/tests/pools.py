"""Made-up in-memory pools for builder tests (no database, no real bank content)."""

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from typing import Any

from oplan_api.services.pool import SubjectPool
from oplan_api.services.units import PoolQuestion

BASE_TIME = datetime(2026, 11, 1, tzinfo=UTC)


def q(qid: str, topic: int, sort_key: int = 0, **fields: Any) -> PoolQuestion:
    return PoolQuestion(id=qid, topic_id=topic, sort_key=sort_key, **fields)


def seen(days_ago: int) -> datetime:
    return BASE_TIME - timedelta(days=days_ago)


def pool(
    questions: list[PoolQuestion], subject_id: int = 1, topics: list[int] | None = None
) -> SubjectPool:
    """A pool whose topics are the ones ``questions`` use (sort order = topic id)."""
    topic_ids = topics or sorted({x.topic_id for x in questions})
    return SubjectPool(
        subject=SimpleNamespace(id=subject_id, slug=f"subject{subject_id}"),  # type: ignore[arg-type]
        topics=[
            SimpleNamespace(id=t, sort_order=t, slug=f"t{t}", name=f"Topic {t}") for t in topic_ids
        ],  # type: ignore[misc]
        questions=questions,
    )


def singles(topic: int, count: int, prefix: str = "", **fields: Any) -> list[PoolQuestion]:
    return [q(f"{prefix}t{topic}-{i:02d}", topic, sort_key=i, **fields) for i in range(count)]
