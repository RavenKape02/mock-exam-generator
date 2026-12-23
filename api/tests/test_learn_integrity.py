"""Learn never touches the study data: exams, scores, trends or the weak-topic split.

A student does everything Learn offers. The numbers the study and the exam
builder read must come out the same, and the five exam tables keep their rows.
"""

from __future__ import annotations

import uuid
from datetime import timedelta
from typing import Any

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import (
    Answer,
    Base,
    Exam,
    ExamItem,
    ExamSubjectScore,
    ExamTopicResult,
    LearnAnswer,
    LearnFinish,
    Question,
    ReviewItem,
    Topic,
)
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.admin.item_analysis import answer_stats
from oplan_api.services.dashboard import score_points
from oplan_api.services.learn.review_list import add_exam_mistakes
from oplan_api.services.planner import split_counts, topic_history
from oplan_api.services.pool import load_pools
from oplan_api.services.progress_report import subject_trends
from oplan_api.services.scoring import previous_score
from oplan_api.services.submit import submit_exam
from oplan_api.services.timeutil import utc_now
from oplan_api.services.topic_totals import topic_totals
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import TZ, today
from tests.reports_factory import exam_of
from tests.tokens import TokenFactory

USER = "user_integrity1"
EXAM_TABLES = (Exam, ExamItem, Answer, ExamTopicResult, ExamSubjectScore)


def submitted(
    session: Session, user, questions: list[Question], chosen: str, days_ago: int, **fields: Any
) -> Exam:
    """An exam graded by the real submit, with every other question answered ``chosen``."""
    subject = seeded_subject(session)
    exam = exam_of(session, user, subject, questions, **fields).exam
    answers = {q.id: chosen if n % 2 else "B" for n, q in enumerate(questions)}
    submit_exam(
        session,
        exam,
        SubmitExam(answers=answers, reason="submit"),
        utc_now() - timedelta(days=days_ago),
    )
    add_exam_mistakes(session, exam, TZ)
    return exam


def rows_of(session: Session, model: type[Base]) -> list[tuple[Any, ...]]:
    table = model.__table__
    return sorted((tuple(row) for row in session.execute(select(table))), key=repr)


def study_numbers(session: Session, exams: list[Exam], questions: list[Question]) -> dict[str, Any]:
    subject = seeded_subject(session)
    history = topic_history(session, USER, [subject.id])
    [pool] = load_pools(session, USER, [subject])
    return {
        "topic_history": history,
        "split_counts": split_counts(pool.slots, 30, history),
        "topic_totals": topic_totals(session, USER, subject.level_id),
        "subject_trends": subject_trends(session, USER, subject.level_id, TZ),
        "score_points": score_points(session, exams, TZ),
        "previous_score": [previous_score(session, exam, TZ) for exam in exams],
        "answer_stats": [answer_stats(session, question, []) for question in questions],
    }


def lesson_events() -> tuple[list[dict[str, Any]], dict[str, Any]]:
    lesson = {"kind": "lesson", "lessonId": "college/math/algebra/1-like-terms"}
    at = utc_now().isoformat()
    steps = [
        {**lesson, "id": str(uuid.uuid4()), "stepId": f"s{n}", "correct": n > 1, "at": at}
        for n in range(4)
    ]
    return steps, {**lesson, "id": str(uuid.uuid4()), "at": at}


def test_learn_leaves_the_study_data_alone(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id=USER)
    math = seeded_subject(db_session)
    topics: list[Topic] = [
        make_topic(db_session, math, slug=slug, sort_order=n)
        for n, slug in enumerate(("algebra", "geometry"))
    ]
    bank = [make_question(db_session, topic, sort_key=n) for topic in topics for n in range(12)]
    exams = [
        submitted(db_session, user, bank[2:10], "A", 9),
        submitted(db_session, user, bank[12:18], "C", 5),
        submitted(
            db_session,
            user,
            bank[4:14],
            "D",
            2,
            mode="practice",
            source="fresh",
            timed=False,
            type="subject",
            subject_id=math.id,
        ),
    ]
    db_session.commit()
    headers = tokens.headers(USER)
    numbers = study_numbers(db_session, exams, bank)
    rows = {model.__tablename__: rows_of(db_session, model) for model in EXAM_TABLES}

    # A Quick 5, half of it wrong.
    quick = auth_client.post(
        "/api/learn/quick-5",
        json={"id": str(uuid.uuid4()), "level": "college", "subject": "math", "topic": "geometry"},
        headers=headers,
    ).json()
    review = auth_client.get("/api/learn/review?level=college", headers=headers).json()
    assert len(quick["questions"]) == 5
    assert len(review["questions"]) > 5
    now = utc_now().isoformat()
    answers = [
        {
            "kind": kind,
            "id": str(uuid.uuid4()),
            "questionId": question["id"],
            "chosen": "B" if n % 2 else "A",
            "at": now,
            **({"setId": quick["id"]} if kind == "quick5" else {}),
        }
        for kind, questions in (("quick5", quick["questions"]), ("review", review["questions"]))
        for n, question in enumerate(questions)
    ]
    steps, lesson_finish = lesson_events()
    finishes = [
        {"kind": "quick5", "id": quick["id"], "at": now},
        {"kind": "review", "id": str(uuid.uuid4()), "level": "college", "at": now},
        lesson_finish,
    ]
    sent = auth_client.post(
        "/api/learn/sync",
        json={"sentAt": now, "answers": [*answers, *steps], "finishes": finishes},
        headers=headers,
    )
    assert sent.status_code == 200, sent.json()
    assert sent.json()["rejected"] == []

    # Learn did save its own rows, and moved the review list.
    db_session.expire_all()
    assert len(db_session.scalars(select(LearnAnswer)).all()) == len(answers) + len(steps)
    assert len(db_session.scalars(select(LearnFinish)).all()) == 3
    assert any(
        item.due_on is not None and item.due_on > today()
        for item in db_session.scalars(select(ReviewItem))
    )

    assert study_numbers(db_session, exams, bank) == numbers
    for model in EXAM_TABLES:
        assert rows_of(db_session, model) == rows[model.__tablename__], model.__tablename__
