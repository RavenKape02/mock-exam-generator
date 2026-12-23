"""Made-up Learn rows and requests for the Learn tests."""

from __future__ import annotations

import threading
import time
import uuid
from collections.abc import Callable, Iterator, Sequence
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import date, datetime
from typing import Any

from sqlalchemy import Engine, delete, text
from sqlalchemy.orm import Session

from oplan_api.models import (
    DeletedUser,
    LearnAnswer,
    LearnFinish,
    Question,
    QuickSet,
    ReviewItem,
    Topic,
    User,
)
from oplan_api.services.timeutil import local_day, utc_now
from tests.conftest import make_settings
from tests.factories import make_question, make_topic, make_user, seeded_subject

TZ = make_settings().tz


def today() -> date:
    """Today in Manila."""
    return local_day(utc_now(), TZ)


def make_review(
    session: Session, user: User, question: Question, due_on: date | None = None, **fields: Any
) -> ReviewItem:
    """A question on the review list, at the first rung and due today unless told.

    At stage 3 (done) it has no due date unless one is given.
    """
    values: dict[str, Any] = {
        "stage": 0,
        "due_on": due_on if fields.get("stage") == 3 else due_on or today(),
        "last_answer_at": datetime(2026, 1, 1, tzinfo=TZ),
    }
    values.update(fields)
    item = ReviewItem(user_id=user.clerk_id, question_id=question.id, **values)
    session.add(item)
    session.flush()
    return item


def make_set(
    session: Session, user: User, topic: Topic, questions: Sequence[Question], **fields: Any
) -> QuickSet:
    """A Quick 5 given out today, unless told."""
    values: dict[str, Any] = {"id": uuid.uuid4(), "day": today()}
    values.update(fields)
    quick = QuickSet(
        user_id=user.clerk_id,
        subject_id=topic.subject_id,
        topic_id=topic.id,
        question_ids=[q.id for q in questions],
        **values,
    )
    session.add(quick)
    session.flush()
    return quick


def make_answer(
    session: Session, user: User, question: Question, chosen: str = "B", **fields: Any
) -> LearnAnswer:
    """A graded Learn answer to a bank question: a review given now, unless told."""
    values: dict[str, Any] = {"id": uuid.uuid4(), "kind": "review", "answered_at": utc_now()}
    values.update(fields)
    answer = LearnAnswer(
        user_id=user.clerk_id,
        subject_id=question.subject_id,
        topic_id=question.topic_id,
        question_id=question.id,
        chosen=chosen,
        is_correct=chosen == question.key,
        **values,
    )
    session.add(answer)
    session.flush()
    return answer


def make_lesson_answer(session: Session, user: User, topic: Topic, **fields: Any) -> LearnAnswer:
    """A right answer to one lesson step, given now, unless told."""
    values: dict[str, Any] = {
        "id": uuid.uuid4(),
        "lesson_id": "college/math/algebra/1-like-terms",
        "step_id": "s1",
        "is_correct": True,
        "answered_at": utc_now(),
    }
    values.update(fields)
    answer = LearnAnswer(
        user_id=user.clerk_id,
        kind="lesson",
        subject_id=topic.subject_id,
        topic_id=topic.id,
        **values,
    )
    session.add(answer)
    session.flush()
    return answer


def make_finish(
    session: Session, user: User, level_id: int, topic: Topic | None = None, **fields: Any
) -> LearnFinish:
    """A finish given now: a Quick 5 of ``topic``, or a Daily review without one."""
    values: dict[str, Any] = {
        "id": uuid.uuid4(),
        "kind": "review" if topic is None else "quick5",
        "finished_at": utc_now(),
    }
    values.update(fields)
    finish = LearnFinish(
        user_id=user.clerk_id,
        level_id=level_id,
        subject_id=topic.subject_id if topic is not None else None,
        topic_id=topic.id if topic is not None else None,
        **values,
    )
    session.add(finish)
    session.flush()
    return finish


# --- Races: real connections and commits, cleaned up afterwards -------------


@dataclass(frozen=True)
class CommittedBank:
    """A student and one math topic of new questions, committed for real."""

    user_id: str
    topic: str
    question_ids: list[str]


@contextmanager
def committed_bank(engine: Engine, user_id: str, count: int) -> Iterator[CommittedBank]:
    """``count`` new questions (key B) and a student, so two connections can race on them."""
    slug = f"race-{user_id.removeprefix('user_').lower()}"

    def clean() -> None:
        with Session(engine) as session:
            session.execute(delete(User).where(User.clerk_id == user_id))
            session.execute(delete(DeletedUser).where(DeletedUser.clerk_id == user_id))
            session.execute(delete(Question).where(Question.id.startswith(f"{slug}-")))
            session.execute(delete(Topic).where(Topic.slug == slug))
            session.commit()

    clean()
    try:
        with Session(engine) as session:
            topic = make_topic(session, seeded_subject(session), slug=slug)
            questions = [make_question(session, topic, id=f"{slug}-{n:02d}") for n in range(count)]
            make_user(session, clerk_id=user_id)
            ids = [q.id for q in questions]
            session.commit()
        yield CommittedBank(user_id=user_id, topic=slug, question_ids=ids)
    finally:
        clean()


def wait_for_lock_waits(engine: Engine, count: int = 1, timeout: float = 10.0) -> None:
    """Block until ``count`` backends of this database wait on a lock."""
    deadline = time.monotonic() + timeout
    query = text(
        "select count(*) from pg_stat_activity "
        "where datname = current_database() and wait_event_type = 'Lock'"
    )
    # Autocommit: inside one transaction Postgres keeps showing the first poll's answer.
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        while time.monotonic() < deadline:
            if conn.execute(query).scalar_one() >= count:
                return
            time.sleep(0.02)
    raise AssertionError(f"fewer than {count} requests waited on a lock")


def in_threads(*calls: Callable[[], Any]) -> Callable[[], list[Any]]:
    """Start each call in its own thread. The returned function waits and gives the results.

    A call that raises gives its exception, so the test can look at it.
    """
    results: list[Any] = [None] * len(calls)

    def run(index: int, call: Callable[[], Any]) -> None:
        try:
            results[index] = call()
        except BaseException as exc:  # inspected in the main thread
            results[index] = exc

    threads = [threading.Thread(target=run, args=pair) for pair in enumerate(calls)]
    for thread in threads:
        thread.start()

    def finish() -> list[Any]:
        for thread in threads:
            thread.join(timeout=30)
        assert not any(thread.is_alive() for thread in threads)
        return results

    return finish
