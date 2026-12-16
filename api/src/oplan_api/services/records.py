"""Turning saved exams into ``ExamRecord``s, in a fixed number of queries."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Sequence
from typing import Any
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import (
    Answer,
    Exam,
    ExamSection,
    ExamSubjectScore,
    ExamTopicResult,
    Level,
    Subject,
    Topic,
)
from oplan_api.schemas.exam_record import ExamRecord, SubjectScore, TopicScore
from oplan_api.services.timeutil import local_day

# The database spells it with an underscore, the wire with a dash (TypeScript's type).
WIRE_STATUS = {"in_progress": "in-progress", "done": "done"}


def answered_count(progress: dict[str, Any]) -> int:
    """How many questions have an answer in a saved progress object."""
    answers = progress.get("answers")
    if not isinstance(answers, dict):
        return 0
    return sum(1 for label in answers.values() if label)


def timer_on(exam: Exam) -> bool:
    """Whether the exam's timer is on now: the saved progress wins over the start setting.

    Practice never has a timer, whatever the saved progress says.
    """
    if exam.mode == "practice":
        return False
    saved = exam.progress.get("timerOn")
    return saved if isinstance(saved, bool) else exam.timed


def _subject_scores(session: Session, exam_ids: list[Any]) -> dict[Any, list[SubjectScore]]:
    rows = session.execute(
        select(
            ExamSubjectScore.exam_id, Subject.slug, ExamSubjectScore.correct, ExamSubjectScore.total
        )
        .join(Subject, Subject.id == ExamSubjectScore.subject_id)
        .where(ExamSubjectScore.exam_id.in_(exam_ids))
        .order_by(Subject.sort_order, Subject.id)
    )
    scores: dict[Any, list[SubjectScore]] = defaultdict(list)
    for exam_id, slug, correct, total in rows:
        scores[exam_id].append(SubjectScore(slug=slug, correct=correct, total=total))
    return scores


def _topic_scores(session: Session, exam_ids: list[Any]) -> dict[Any, list[TopicScore]]:
    rows = session.execute(
        select(
            ExamTopicResult.exam_id,
            Subject.slug,
            Topic.slug,
            ExamTopicResult.correct,
            ExamTopicResult.total,
        )
        .join(Subject, Subject.id == ExamTopicResult.subject_id)
        .join(Topic, Topic.id == ExamTopicResult.topic_id)
        .where(ExamTopicResult.exam_id.in_(exam_ids))
        .order_by(Subject.sort_order, Subject.id, Topic.sort_order, Topic.id)
    )
    scores: dict[Any, list[TopicScore]] = defaultdict(list)
    for exam_id, subject, topic, correct, total in rows:
        scores[exam_id].append(
            TopicScore(subject=subject, topic=topic, correct=correct, total=total)
        )
    return scores


def _answered_counts(session: Session, exam_ids: list[Any]) -> dict[Any, int]:
    """Questions answered (not left blank) per submitted exam, from its graded answers."""
    rows = session.execute(
        select(Answer.exam_id, func.count())
        .where(Answer.exam_id.in_(exam_ids), Answer.chosen.is_not(None))
        .group_by(Answer.exam_id)
    )
    return {exam_id: count for exam_id, count in rows}


def _topic_slugs(session: Session, topic_ids: set[int]) -> dict[int, str]:
    """The slugs of the topics practice sessions kept to."""
    rows = session.execute(select(Topic.id, Topic.slug).where(Topic.id.in_(topic_ids)))
    return {topic_id: slug for topic_id, slug in rows}


def _minutes(session: Session, exam_ids: list[Any]) -> dict[Any, int]:
    """Time allowed per exam: the sum of its section minutes."""
    rows = session.execute(
        select(ExamSection.exam_id, func.sum(ExamSection.minutes))
        .where(ExamSection.exam_id.in_(exam_ids))
        .group_by(ExamSection.exam_id)
    )
    return {exam_id: int(total) for exam_id, total in rows}


def timed_throughout(exam: Exam) -> bool:
    """Whether the exam started timed and its time limit held to the end."""
    return exam.timed and not exam.timer_interrupted


def ms_used(exam: Exam, minutes: int) -> int | None:
    """Time a done exam took, from its time left at submit, when that time can be trusted.

    Null while in progress, for an exam not timed throughout, and when no time left
    was recorded. Practice sessions are never timed, so they are null too. The time
    left at submit is already capped at the exam's time, so this is never below 0.
    """
    if exam.status != "done" or not timed_throughout(exam) or exam.ms_left is None:
        return None
    return max(0, minutes * 60_000 - exam.ms_left)


def exam_records(session: Session, exams: Sequence[Exam], tz: ZoneInfo) -> list[ExamRecord]:
    """One ``ExamRecord`` per exam, in the given order. Abandoned exams are not allowed.

    It runs six small queries whatever the number of exams: levels, subjects,
    minutes allowed, subject scores, topic results and answered counts, plus one
    for topic slugs when a practice session kept to one topic.
    """
    if not exams:
        return []
    if any(exam.status not in WIRE_STATUS for exam in exams):
        raise ValueError("abandoned exams have no record")
    levels = {level_id: slug for level_id, slug in session.execute(select(Level.id, Level.slug))}
    subjects = {
        subject_id: slug for subject_id, slug in session.execute(select(Subject.id, Subject.slug))
    }
    minutes = _minutes(session, [exam.id for exam in exams])
    done_ids = [exam.id for exam in exams if exam.status == "done"]
    subject_scores = _subject_scores(session, done_ids) if done_ids else {}
    topic_scores = _topic_scores(session, done_ids) if done_ids else {}
    answered = _answered_counts(session, done_ids) if done_ids else {}
    topic_ids = {exam.topic_id for exam in exams if exam.topic_id is not None}
    topic_slugs = _topic_slugs(session, topic_ids) if topic_ids else {}

    records = []
    for exam in exams:
        in_progress = exam.status == "in_progress"
        allowed = minutes.get(exam.id, 0)
        records.append(
            ExamRecord(
                id=exam.id,
                level=levels[exam.level_id],
                type=exam.type,
                subject=subjects[exam.subject_id] if exam.subject_id is not None else None,
                per_subject=exam.per_subject,
                question_count=exam.question_count,
                timed=exam.timed,
                timed_throughout=timed_throughout(exam),
                minutes=allowed,
                status=WIRE_STATUS[exam.status],
                created_at=exam.created_at,
                submitted_at=exam.submitted_at,
                date=local_day(exam.submitted_at or exam.created_at, tz),
                subjects=subject_scores.get(exam.id, []),
                topics=topic_scores.get(exam.id, []),
                regraded=exam.regraded_at is not None,
                mode=exam.mode,
                source=exam.source,
                topic=topic_slugs[exam.topic_id] if exam.topic_id is not None else None,
                from_exam=exam.from_exam_id,
                answered=(
                    answered_count(exam.progress) if in_progress else answered.get(exam.id, 0)
                ),
                ms_left=exam.ms_left if in_progress and timer_on(exam) else None,
                ms_used=ms_used(exam, allowed),
            )
        )
    return records


def exam_record(session: Session, exam: Exam, tz: ZoneInfo) -> ExamRecord:
    """The ``ExamRecord`` of one exam."""
    return exam_records(session, [exam], tz)[0]
