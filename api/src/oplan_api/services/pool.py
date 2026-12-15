"""Loading what the builder may pick from: a subject's servable questions.

A question is servable when it is active, its topic is active, and its figure
(if any) has been uploaded to R2. Generated questions in the ready pool are
active rows of the same table, so bank and pool are read together, once.
Each question carries when the user last saw it and whether it already sits
in another in-progress exam of theirs.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Sequence
from dataclasses import dataclass, field

from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamItem, Figure, Question, SeenQuestion, Subject, Topic
from oplan_api.services.planner import TopicSlot
from oplan_api.services.units import PoolQuestion


@dataclass(slots=True)
class SubjectPool:
    """One subject's servable questions and the topics they cover, in display order."""

    subject: Subject
    topics: list[Topic] = field(default_factory=list)
    questions: list[PoolQuestion] = field(default_factory=list)

    @property
    def slots(self) -> list[TopicSlot]:
        return [TopicSlot(topic_id=t.id, sort_order=t.sort_order) for t in self.topics]


def in_progress_question_ids(session: Session, user_id: str) -> set[str]:
    """The questions in the user's in-progress exam, which no new exam may reuse.

    One small query: ``exams_one_in_progress`` allows at most one such exam,
    so this is that exam's items, not a check per pool question.
    """
    return set(
        session.scalars(
            select(ExamItem.question_id)
            .join(Exam, Exam.id == ExamItem.exam_id)
            .where(Exam.user_id == user_id, Exam.status == "in_progress")
        )
    )


def load_pools(session: Session, user_id: str, subjects: Sequence[Subject]) -> list[SubjectPool]:
    """A pool for each of ``subjects``, in the same order. Three queries in all.

    Only topics with at least one servable question are listed (step 1 of the
    building algorithm), sorted by ``sort_order``, then name.
    """
    subject_ids = [s.id for s in subjects]
    if not subject_ids:
        return []
    blocked = in_progress_question_ids(session, user_id)
    rows = session.execute(
        select(
            Question.id,
            Question.subject_id,
            Question.topic_id,
            Question.sort_key,
            Question.passage_id,
            Question.depends_on,
            SeenQuestion.last_seen_at,
        )
        .join(Topic, and_(Topic.id == Question.topic_id, Topic.is_active))
        .outerjoin(Figure, Figure.id == Question.figure_id)
        .outerjoin(
            SeenQuestion,
            and_(SeenQuestion.question_id == Question.id, SeenQuestion.user_id == user_id),
        )
        .where(
            Question.subject_id.in_(subject_ids),
            Question.status == "active",
            or_(Question.figure_id.is_(None), Figure.uploaded_at.is_not(None)),
        )
        .order_by(Question.id)
    ).all()

    questions: defaultdict[int, list[PoolQuestion]] = defaultdict(list)
    for row in rows:
        questions[row.subject_id].append(
            PoolQuestion(
                id=row.id,
                topic_id=row.topic_id,
                sort_key=row.sort_key,
                passage_id=row.passage_id,
                depends_on=row.depends_on,
                last_seen_at=row.last_seen_at,
                blocked=row.id in blocked,
            )
        )

    used_topics = {q.topic_id for qs in questions.values() for q in qs}
    topics = session.scalars(
        select(Topic)
        .where(Topic.subject_id.in_(subject_ids), Topic.id.in_(used_topics))
        .order_by(Topic.sort_order, Topic.name, Topic.id)
    ).all()
    topics_by_subject: defaultdict[int, list[Topic]] = defaultdict(list)
    for topic in topics:
        topics_by_subject[topic.subject_id].append(topic)

    return [
        SubjectPool(
            subject=subject,
            topics=topics_by_subject[subject.id],
            questions=questions[subject.id],
        )
        for subject in subjects
    ]
