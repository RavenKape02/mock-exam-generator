"""Small builders for made-up test data. Real bank content is never used in tests."""

from itertools import count
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import (
    Exam,
    ExamItem,
    ExamSection,
    Level,
    Question,
    Subject,
    Topic,
    User,
)

_ids = count(1)


def next_id(prefix: str) -> str:
    """A unique made-up id such as ``test-q-7``."""
    return f"{prefix}-{next(_ids)}"


def seeded_subject(session: Session, level: str = "college", slug: str = "math") -> Subject:
    """One of the subjects seeded by the first migration."""
    return session.execute(
        select(Subject)
        .join(Level, Level.id == Subject.level_id)
        .where(Level.slug == level, Subject.slug == slug)
    ).scalar_one()


def make_topic(session: Session, subject: Subject, **fields: Any) -> Topic:
    values: dict[str, Any] = {"slug": next_id("test-topic"), "name": "Made-up topic"}
    values.setdefault("sort_order", 1)
    values.update(fields)
    topic = Topic(subject_id=subject.id, **values)
    session.add(topic)
    session.flush()
    return topic


def make_question(session: Session, topic: Topic, **fields: Any) -> Question:
    values: dict[str, Any] = {
        "id": next_id("test-q"),
        "subject_id": topic.subject_id,
        "topic_id": topic.id,
        "stem": "What is one plus one?",
        "options": [
            {"label": "A", "text": "1"},
            {"label": "B", "text": "2"},
            {"label": "C", "text": "3"},
            {"label": "D", "text": "4"},
        ],
        "key": "B",
    }
    values.update(fields)
    question = Question(**values)
    session.add(question)
    session.flush()
    return question


def make_user(session: Session, **fields: Any) -> User:
    user = User(clerk_id=fields.pop("clerk_id", f"user_test{next(_ids)}"), **fields)
    session.add(user)
    session.flush()
    return user


def make_exam(session: Session, user: User, **fields: Any) -> Exam:
    """A full college exam in progress, unless ``fields`` say otherwise."""
    values: dict[str, Any] = {
        "level_id": seeded_subject(session).level_id,
        "type": "full",
        "per_subject": 10,
        "timed": True,
        "question_count": 40,
        "seed": 12345,
    }
    values.update(fields)
    exam = Exam(user_id=user.clerk_id, **values)
    session.add(exam)
    session.flush()
    return exam


def add_section(session: Session, exam: Exam, subject: Subject, position: int = 0) -> ExamSection:
    section = ExamSection(
        exam_id=exam.id,
        position=position,
        subject_id=subject.id,
        question_count=10,
        minutes=10,
    )
    session.add(section)
    session.flush()
    return section


def add_item(
    session: Session, exam: Exam, question: Question, position: int, **fields: Any
) -> ExamItem:
    values: dict[str, Any] = {
        "number": position + 1,
        "section_position": 0,
        "subject_id": question.subject_id,
        "topic_id": question.topic_id,
        "passage_id": question.passage_id,
    }
    values.update(fields)
    item = ExamItem(exam_id=exam.id, position=position, question_id=question.id, **values)
    session.add(item)
    session.flush()
    return item
