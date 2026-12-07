"""Subject scores and topic results of a graded exam.

Topic results carry the exam's ``user_id`` so the weak-topic weights (w_t)
of later exams are one index scan. Every item counts in its total, so a blank
lowers the score and raises the topic's miss rate.
"""

from __future__ import annotations

import uuid
from collections.abc import Sequence
from dataclasses import dataclass

from sqlalchemy.orm import Session

from oplan_api.models import ExamSubjectScore, ExamTopicResult
from oplan_api.services.grading import GradedItem


@dataclass(slots=True)
class Tally:
    correct: int = 0
    total: int = 0

    def add(self, is_correct: bool) -> None:
        self.total += 1
        self.correct += int(is_correct)


@dataclass(frozen=True, slots=True)
class ExamTallies:
    subjects: dict[int, Tally]  # subject id -> tally
    topics: dict[int, tuple[int, Tally]]  # topic id -> (subject id, tally)


def tally(graded: Sequence[GradedItem]) -> ExamTallies:
    """Correct and total per subject and per topic (the build-time topic snapshot)."""
    subjects: dict[int, Tally] = {}
    topics: dict[int, tuple[int, Tally]] = {}
    for item in graded:
        subjects.setdefault(item.subject_id, Tally()).add(item.is_correct)
        topics.setdefault(item.topic_id, (item.subject_id, Tally()))[1].add(item.is_correct)
    return ExamTallies(subjects=subjects, topics=topics)


def save_scores(
    session: Session, exam_id: uuid.UUID, user_id: str, graded: Sequence[GradedItem]
) -> ExamTallies:
    """Insert the exam's subject scores and topic results. The caller commits."""
    tallies = tally(graded)
    session.add_all(
        ExamSubjectScore(
            exam_id=exam_id, subject_id=subject_id, correct=score.correct, total=score.total
        )
        for subject_id, score in tallies.subjects.items()
    )
    session.add_all(
        ExamTopicResult(
            exam_id=exam_id,
            user_id=user_id,
            subject_id=subject_id,
            topic_id=topic_id,
            correct=score.correct,
            total=score.total,
        )
        for topic_id, (subject_id, score) in tallies.topics.items()
    )
    session.flush()
    return tallies
