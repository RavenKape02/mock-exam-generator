"""The review ladder, the review list and what puts a question on it."""

from datetime import UTC, date, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import LearnAnswer, Question, ReviewItem, Topic, User
from oplan_api.services.learn.ladder import after_right, after_wrong
from oplan_api.services.learn.review_list import (
    add_wrong,
    answer_right,
    due_ids,
    reviewed_today,
)
from oplan_api.services.pool import load_pools
from oplan_api.services.user_lock import lock_user
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import TZ, make_answer, make_review, today
from tests.papers import paper_exam
from tests.reports_factory import exam_of
from tests.tokens import TokenFactory

USER = "user_ladder1"
# 09:00 in Manila on 23 December.
MORNING = datetime(2026, 12, 23, 1, 0, tzinfo=UTC)
DAY = date(2026, 12, 23)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session))


@pytest.fixture
def question(db_session: Session, topic: Topic) -> Question:
    return make_question(db_session, topic)


def listed(session: Session, user_id: str = USER) -> dict[str, tuple[int, date | None]]:
    """The student's review list: question id to (stage, due date)."""
    rows = session.scalars(
        select(ReviewItem)
        .where(ReviewItem.user_id == user_id)
        .execution_options(populate_existing=True)
    )
    return {row.question_id: (row.stage, row.due_on) for row in rows}


def test_the_ladder() -> None:
    day = date(2026, 12, 23)
    assert after_wrong(day) == (0, date(2026, 12, 24))
    assert after_right(0, day) == (1, date(2026, 12, 26))
    assert after_right(1, day) == (2, date(2026, 12, 30))
    assert after_right(2, day) == (3, None)


def test_a_wrong_answer_is_due_the_next_manila_day(db_session, user, question) -> None:
    late = datetime(2026, 12, 23, 16, 30, tzinfo=UTC)  # 00:30 on the 24th in Manila

    add_wrong(db_session, USER, [question.id, question.id], late, TZ)

    assert listed(db_session) == {question.id: (0, date(2026, 12, 25))}


def test_a_wrong_answer_starts_a_question_over(db_session, user, question) -> None:
    make_review(db_session, user, question, stage=3, last_answer_at=MORNING - timedelta(days=9))

    add_wrong(db_session, USER, [question.id], MORNING, TZ)

    assert listed(db_session) == {question.id: (0, DAY + timedelta(days=1))}


def test_an_older_wrong_answer_changes_nothing(db_session, user, question) -> None:
    due = DAY + timedelta(days=3)
    make_review(db_session, user, question, due, stage=1, last_answer_at=MORNING)

    for at in (MORNING, MORNING - timedelta(hours=1)):
        add_wrong(db_session, USER, [question.id], at, TZ)

    assert listed(db_session) == {question.id: (1, due)}


def test_right_answers_climb_only_when_due(db_session, user, question) -> None:
    make_review(db_session, user, question, DAY)

    climb = []
    for days in (0, 1, 3, 9, 10, 30):
        answer_right(db_session, USER, question.id, MORNING + timedelta(days=days), TZ)
        climb.append(listed(db_session)[question.id])

    third, tenth = DAY + timedelta(days=3), DAY + timedelta(days=10)
    assert climb == [(1, third), (1, third), (2, tenth), (2, tenth), (3, None), (3, None)]


def test_a_right_answer_off_the_list_adds_nothing(db_session, user, question) -> None:
    answer_right(db_session, USER, question.id, MORNING, TZ)

    assert listed(db_session) == {}


def test_reviewed_today_counts_questions_once_in_the_level(db_session, user, topic) -> None:
    first, second = (make_question(db_session, topic) for _ in range(2))
    hs_topic = make_topic(db_session, seeded_subject(db_session, "high_school"))
    other_level = make_question(db_session, hs_topic)
    midnight = datetime(2026, 12, 22, 16, 0, tzinfo=UTC)  # 00:00 on the 23rd in Manila
    make_answer(db_session, user, first, answered_at=midnight)
    make_answer(db_session, user, first, answered_at=MORNING)
    make_answer(db_session, user, second, answered_at=midnight - timedelta(seconds=1))
    make_answer(db_session, user, other_level, answered_at=MORNING)
    level_id = seeded_subject(db_session).level_id

    assert reviewed_today(db_session, USER, level_id, DAY, TZ) == 1
    assert reviewed_today(db_session, USER, level_id, DAY - timedelta(days=1), TZ) == 1


def test_due_questions_come_oldest_first(db_session, user, topic) -> None:
    math = seeded_subject(db_session)
    late, tied_new, tied_old, tomorrow = (make_question(db_session, topic) for _ in range(4))
    make_review(db_session, user, tied_new, DAY, last_answer_at=MORNING - timedelta(days=1))
    make_review(db_session, user, tied_old, DAY, last_answer_at=MORNING - timedelta(days=2))
    make_review(db_session, user, late, DAY - timedelta(days=5))
    make_review(db_session, user, tomorrow, DAY + timedelta(days=1))

    due = due_ids(db_session, USER, load_pools(db_session, USER, [math]), DAY)

    assert due == [late.id, tied_old.id, tied_new.id]


def test_a_missing_user_cannot_be_locked(db_session, user) -> None:
    assert lock_user(db_session, USER) is True
    assert lock_user(db_session, "user_neverseen1") is False


# --- Submitting an exam ---------------------------------------------------------


def submit(client: TestClient, tokens: TokenFactory, exam_id: object, answers: dict):
    return client.post(
        f"/api/exams/{exam_id}/submit",
        json={"answers": answers, "reason": "submit"},
        headers=tokens.headers(USER),
    )


def test_a_submitted_exam_adds_its_wrong_answers(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    paper = paper_exam(db_session, user)
    right, wrong, blank, also_wrong, missing = paper.ids
    answers = {right: "B", wrong: "A", blank: None, also_wrong: "C"}

    first = submit(auth_client, tokens, paper.exam.id, answers)
    before = listed(db_session)
    repeat = submit(auth_client, tokens, paper.exam.id, {missing: "A"})

    assert (first.status_code, repeat.status_code) == (200, 200)
    tomorrow = (0, today() + timedelta(days=1))
    assert before == {wrong: tomorrow, also_wrong: tomorrow}
    assert listed(db_session) == before


def test_a_practice_adds_the_answers_locked_with_check(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    questions = [make_question(db_session, topic) for _ in range(2)]
    practice = exam_of(
        db_session,
        user,
        seeded_subject(db_session),
        questions,
        mode="practice",
        source="fresh",
        timed=False,
        type="subject",
        subject_id=topic.subject_id,
    )
    checked = auth_client.post(
        f"/api/exams/{practice.exam.id}/items/0/check",
        json={"chosen": "A"},
        headers=tokens.headers(USER),
    )
    assert checked.status_code == 200, checked.json()
    assert listed(db_session) == {}  # only a submit feeds the list

    response = submit(auth_client, tokens, practice.exam.id, {questions[1].id: "B"})

    assert response.status_code == 200
    assert set(listed(db_session)) == {questions[0].id}


def test_a_submit_never_writes_a_learn_answer(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    paper = paper_exam(db_session, user)

    submit(auth_client, tokens, paper.exam.id, {paper.ids[0]: "A"})

    assert db_session.scalars(select(LearnAnswer)).all() == []
