"""Daily review: GET /api/learn/review."""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import ReviewItem, Topic, User
from tests.factories import (
    make_figure,
    make_passage,
    make_question,
    make_source,
    make_topic,
    make_user,
    seeded_subject,
)
from tests.learn_factory import TZ, make_answer, make_review, today
from tests.reports_factory import exam_of
from tests.tokens import TokenFactory

USER = "user_reviewer1"
QUESTION_KEYS = {
    "id",
    "topic",
    "passageId",
    "stem",
    "figure",
    "options",
    "dependsOn",
    "language",
    "key",
    "explanation",
    "source",
    "subject",
    "before",
}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="algebra")


def review(client: TestClient, tokens: TokenFactory, level: str = "college"):
    return client.get(f"/api/learn/review?level={level}", headers=tokens.headers(USER))


def ids(client: TestClient, tokens: TokenFactory, level: str = "college") -> list[str]:
    response = review(client, tokens, level)
    assert response.status_code == 200, response.json()
    return [q["id"] for q in response.json()["questions"]]


def at(minutes: int) -> datetime:
    return datetime(2026, 1, 1, 9, minutes, tzinfo=TZ)


def test_a_new_student_has_nothing_to_review(auth_client, tokens, db_session, user) -> None:
    response = review(auth_client, tokens)

    assert response.status_code == 200
    assert response.json() == {"questions": [], "passages": {}}
    assert response.headers["Cache-Control"] == "no-store"


def test_a_question_comes_with_its_key_and_passage(
    auth_client, tokens, db_session, user, topic
) -> None:
    math = seeded_subject(db_session)
    passage = make_passage(db_session, math, title="A made-up title")
    question = make_question(
        db_session,
        topic,
        passage_id=passage.id,
        figure_id=make_figure(db_session, math).id,
        source_id=make_source(db_session, math, slug="book9").id,
        explanation="Because it is.",
    )
    make_review(db_session, user, question)

    body = review(auth_client, tokens).json()

    [sent] = body["questions"]
    assert set(sent) == QUESTION_KEYS
    assert (sent["id"], sent["subject"], sent["topic"]) == (question.id, "math", "algebra")
    assert (sent["key"], sent["explanation"], sent["source"]) == ("B", "Because it is.", "book9")
    assert sent["figure"]["width"] == 100
    assert sent["before"] == []
    assert body["passages"] == {
        passage.id: {"id": passage.id, "title": "A made-up title", "text": "A made-up passage."}
    }


def test_at_most_15_a_day_oldest_first(auth_client, tokens, db_session, user, topic) -> None:
    questions = [make_question(db_session, topic) for _ in range(20)]
    # The last one made is the oldest due.
    for days, question in enumerate(questions):
        make_review(db_session, user, question, today() - timedelta(days=days))
    oldest_first = [q.id for q in reversed(questions)]

    first = ids(auth_client, tokens)
    for question in questions[-4:]:
        make_answer(db_session, user, question)
        db_session.get(ReviewItem, (USER, question.id)).due_on = today() + timedelta(days=3)
    db_session.flush()
    later = ids(auth_client, tokens)

    assert first == oldest_first[:15]
    assert later == oldest_first[4:15]


def test_nothing_more_after_15_today(auth_client, tokens, db_session, user, topic) -> None:
    for _ in range(15):
        make_answer(db_session, user, make_question(db_session, topic))
    make_review(db_session, user, make_question(db_session, topic))

    assert ids(auth_client, tokens) == []


def test_questions_on_one_passage_sit_together(
    auth_client, tokens, db_session, user, topic
) -> None:
    passage = make_passage(db_session, seeded_subject(db_session))
    first, alone, second = (
        make_question(db_session, topic, passage_id=p) for p in (passage.id, None, passage.id)
    )
    for minutes, question in enumerate((first, alone, second)):
        make_review(db_session, user, question, last_answer_at=at(minutes))

    assert ids(auth_client, tokens) == [first.id, second.id, alone.id]


def test_a_parent_is_shown_before_its_child(auth_client, tokens, db_session, user, topic) -> None:
    passage = make_passage(db_session, seeded_subject(db_session))
    root = make_question(db_session, topic, passage_id=passage.id)
    middle = make_question(db_session, topic, depends_on=root.id, key="C")
    child = make_question(db_session, topic, depends_on=middle.id)
    make_review(db_session, user, child)

    body = review(auth_client, tokens).json()

    [sent] = body["questions"]
    assert (sent["id"], sent["dependsOn"]) == (child.id, middle.id)
    assert [(q["id"], q["key"]) for q in sent["before"]] == [(root.id, "B"), (middle.id, "C")]
    assert "before" not in sent["before"][0]
    assert set(body["passages"]) == {passage.id}


def test_a_parent_that_is_due_too_is_asked_first(
    auth_client, tokens, db_session, user, topic
) -> None:
    parent = make_question(db_session, topic)
    child = make_question(db_session, topic, depends_on=parent.id)
    make_review(db_session, user, child, last_answer_at=at(0))
    make_review(db_session, user, parent, last_answer_at=at(1))

    assert ids(auth_client, tokens) == [parent.id, child.id]


def test_a_child_on_another_passage_still_waits_for_its_parent(
    auth_client, tokens, db_session, user, topic
) -> None:
    passage = make_passage(db_session, seeded_subject(db_session))
    neighbour = make_question(db_session, topic, passage_id=passage.id)
    parent = make_question(db_session, topic)
    child = make_question(db_session, topic, passage_id=passage.id, depends_on=parent.id)
    for minutes, question in enumerate((neighbour, child, parent)):
        make_review(db_session, user, question, last_answer_at=at(minutes))

    assert ids(auth_client, tokens) == [neighbour.id, parent.id, child.id]


def test_questions_that_cannot_be_shown_wait_on_the_list(
    auth_client, tokens, db_session, user, topic
) -> None:
    math = seeded_subject(db_session)
    off = make_topic(db_session, math, is_active=False)
    shown = make_question(db_session, topic)
    retired = make_question(db_session, topic, status="inactive")
    topic_off = make_question(db_session, off)
    no_figure = make_question(
        db_session, topic, figure_id=make_figure(db_session, math, uploaded=False).id
    )
    in_exam = make_question(db_session, topic)
    child_of_exam = make_question(db_session, topic, depends_on=in_exam.id)
    child_of_retired = make_question(db_session, topic, depends_on=retired.id)
    grandchild = make_question(db_session, topic, depends_on=child_of_exam.id)
    hidden = [
        retired,
        topic_off,
        no_figure,
        in_exam,
        child_of_exam,
        child_of_retired,
        grandchild,
    ]
    for question in [shown, *hidden]:
        make_review(db_session, user, question)
    open_exam = exam_of(db_session, user, math, [in_exam])

    during = ids(auth_client, tokens)
    open_exam.exam.status = "abandoned"
    open_exam.exam.abandoned_at = datetime.now(TZ)
    db_session.flush()
    after = ids(auth_client, tokens)

    assert during == [shown.id]
    assert set(after) == {shown.id, in_exam.id, child_of_exam.id, grandchild.id}
    rows = db_session.scalars(select(ReviewItem).where(ReviewItem.user_id == USER)).all()
    assert len(rows) == 8


def test_each_level_has_its_own_review(auth_client, tokens, db_session, user, topic) -> None:
    hs_topic = make_topic(db_session, seeded_subject(db_session, "high_school"))
    college, high_school = make_question(db_session, topic), make_question(db_session, hs_topic)
    make_review(db_session, user, college)
    make_review(db_session, user, high_school)

    assert ids(auth_client, tokens) == [college.id]
    assert ids(auth_client, tokens, "high_school") == [high_school.id]


def test_another_students_review_is_never_sent(
    auth_client, tokens, db_session, user, topic
) -> None:
    make_review(db_session, make_user(db_session), make_question(db_session, topic))

    assert ids(auth_client, tokens) == []


def test_the_review_needs_a_session_and_a_level(auth_client, tokens, user) -> None:
    assert auth_client.get("/api/learn/review?level=college").status_code == 401
    assert review(auth_client, tokens, "middle_school").status_code == 422
