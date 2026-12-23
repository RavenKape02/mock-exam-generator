"""Quick 5: POST /api/learn/quick-5."""

from __future__ import annotations

import uuid
from datetime import timedelta

import pytest
from fastapi import Response
from fastapi.testclient import TestClient
from sqlalchemy import Engine, delete, insert, select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.errors import AppError
from oplan_api.models import (
    DeletedUser,
    ExamItem,
    Level,
    Question,
    QuickSet,
    SeenQuestion,
    Topic,
    UsageDay,
    User,
)
from oplan_api.routers.exams import create_exam
from oplan_api.routers.learn import start_quick_five
from oplan_api.schemas.exams import CreateExam
from oplan_api.schemas.learn import QuickFiveIn
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now
from oplan_api.services.usage import charge_questions, questions_used
from oplan_api.services.user_lock import lock_user
from tests.conftest import make_settings
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import (
    committed_bank,
    in_threads,
    make_answer,
    make_finish,
    make_set,
    today,
    wait_for_lock_waits,
)
from tests.reports_factory import exam_of
from tests.tokens import TokenFactory

USER = "user_quick1"
LIMIT = 50


@pytest.fixture
def settings() -> Settings:
    return make_settings(daily_limit=LIMIT)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="algebra")


def add_questions(session: Session, topic: Topic, count: int) -> list[Question]:
    return [make_question(session, topic, sort_key=n) for n in range(count)]


def ask(client: TestClient, tokens: TokenFactory, set_id: uuid.UUID | None = None, **changes):
    body = {
        "id": str(set_id or uuid.uuid4()),
        "level": "college",
        "subject": "math",
        "topic": "algebra",
        **changes,
    }
    return client.post("/api/learn/quick-5", json=body, headers=tokens.headers(USER))


def given(response) -> list[str]:
    assert response.status_code == 200, response.json()
    return [q["id"] for q in response.json()["questions"]]


def used(session: Session, user_id: str = USER) -> int:
    return questions_used(session, user_id, today())


def use_up(session: Session, left: int) -> None:
    """Charge today's limit until ``left`` questions are left."""
    charge_questions(session, USER, today(), LIMIT - left, LIMIT)


def sets(session: Session) -> list[QuickSet]:
    return list(session.scalars(select(QuickSet).where(QuickSet.user_id == USER)))


def assert_refused(response, code: str, session: Session, charged: int) -> None:
    assert response.status_code == 409
    assert response.json()["code"] == code
    assert used(session) == charged
    assert sets(session) == []


def test_quick_5_gives_five_new_questions_and_charges_five(
    auth_client, tokens, db_session, user, topic
) -> None:
    bank = add_questions(db_session, topic, 8)
    other = make_topic(db_session, seeded_subject(db_session), slug="geometry")
    add_questions(db_session, other, 3)
    mark_seen(db_session, USER, [bank[0].id], utc_now())
    set_id = uuid.uuid4()

    response = ask(auth_client, tokens, set_id)

    ids = given(response)
    body = response.json()
    assert len(ids) == len(set(ids)) == 5
    assert set(ids) <= {q.id for q in bank[1:]}
    assert (body["id"], body["subject"], body["topic"]) == (str(set_id), "math", "algebra")
    assert (body["answered"], body["passages"]) == ({}, {})
    assert {q["key"] for q in body["questions"]} == {"B"}
    assert (body["usage"]["usedToday"], body["usage"]["left"]) == (5, LIMIT - 5)
    assert response.headers["Cache-Control"] == "no-store"
    assert used(db_session) == 5
    [saved] = sets(db_session)
    assert (saved.id, saved.question_ids, saved.day) == (set_id, ids, today())


def test_the_set_is_marked_seen(auth_client, tokens, db_session, user, topic) -> None:
    add_questions(db_session, topic, 7)

    ids = given(ask(auth_client, tokens))

    seen = db_session.scalars(
        select(SeenQuestion.question_id).where(SeenQuestion.user_id == USER)
    ).all()
    assert set(seen) == set(ids)


def test_a_chain_stays_together_root_first(auth_client, tokens, db_session, user, topic) -> None:
    root = make_question(db_session, topic)
    child = make_question(db_session, topic, depends_on=root.id)

    body = ask(auth_client, tokens).json()

    assert [q["id"] for q in body["questions"]] == [root.id, child.id]
    assert [q["id"] for q in body["questions"][1]["before"]] == [root.id]


def test_the_same_id_returns_the_same_set_uncharged(
    auth_client, tokens, db_session, user, topic
) -> None:
    add_questions(db_session, topic, 12)
    set_id = uuid.uuid4()

    first = ask(auth_client, tokens, set_id)
    second = ask(auth_client, tokens, set_id)

    assert given(second) == given(first)
    assert second.json() == first.json()
    assert used(db_session) == 5
    assert len(sets(db_session)) == 1


def test_a_second_tab_gets_the_same_set(auth_client, tokens, db_session, user, topic) -> None:
    add_questions(db_session, topic, 12)

    first = ask(auth_client, tokens)
    second = ask(auth_client, tokens)

    assert second.json() == first.json()  # the first set's id, not the one just sent
    assert used(db_session) == 5


def test_a_resumed_set_has_only_what_is_left(auth_client, tokens, db_session, user, topic) -> None:
    bank = add_questions(db_session, topic, 5)
    quick = make_set(db_session, user, topic, bank)
    make_answer(db_session, user, bank[0], "B", kind="quick5", set_id=quick.id)
    make_answer(db_session, user, bank[2], "A", kind="quick5", set_id=quick.id)

    response = ask(auth_client, tokens)

    assert given(response) == [bank[1].id, bank[3].id, bank[4].id]
    assert response.json()["answered"] == {bank[0].id: True, bank[2].id: False}


@pytest.mark.parametrize("ended", ["answered", "finished", "yesterday"])
def test_a_finished_or_old_set_makes_a_new_one(
    auth_client, tokens, db_session, user, topic, ended
) -> None:
    bank = add_questions(db_session, topic, 10)
    day = today() - timedelta(days=1) if ended == "yesterday" else today()
    old = make_set(db_session, user, topic, bank[:5], day=day)
    mark_seen(db_session, USER, [q.id for q in bank[:5]], utc_now())
    if ended == "answered":
        for question in bank[:5]:
            make_answer(db_session, user, question, kind="quick5", set_id=old.id)
    if ended == "finished":
        make_finish(db_session, user, seeded_subject(db_session).level_id, topic, id=old.id)
    set_id = uuid.uuid4()

    response = ask(auth_client, tokens, set_id)

    assert set(given(response)) == {q.id for q in bank[5:]}
    assert response.json()["id"] == str(set_id)
    assert used(db_session) == 5


def test_a_finished_set_asked_by_its_id_comes_back_uncharged(
    auth_client, tokens, db_session, user, topic
) -> None:
    bank = add_questions(db_session, topic, 10)
    old = make_set(db_session, user, topic, bank[:5], day=today() - timedelta(days=3))
    for n, question in enumerate(bank[:5]):
        make_answer(db_session, user, question, "B" if n else "A", kind="quick5", set_id=old.id)
    make_finish(db_session, user, seeded_subject(db_session).level_id, topic, id=old.id)

    response = ask(auth_client, tokens, old.id)

    assert given(response) == []
    assert response.json()["answered"] == {q.id: n > 0 for n, q in enumerate(bank[:5])}
    assert used(db_session) == 0


def test_a_set_keeps_its_own_topic(auth_client, tokens, db_session, user, topic) -> None:
    science = seeded_subject(db_session, slug="science")
    biology = make_topic(db_session, science, slug="biology")
    quick = make_set(db_session, user, biology, add_questions(db_session, biology, 2))
    add_questions(db_session, topic, 5)

    body = ask(auth_client, tokens, quick.id).json()

    assert (body["subject"], body["topic"], len(body["questions"])) == ("science", "biology", 2)


def test_three_new_questions_left_gives_and_charges_three(
    auth_client, tokens, db_session, user, topic
) -> None:
    bank = add_questions(db_session, topic, 5)
    mark_seen(db_session, USER, [q.id for q in bank[:2]], utc_now())

    assert set(given(ask(auth_client, tokens))) == {q.id for q in bank[2:]}
    assert used(db_session) == 3


def test_none_left_is_409_no_new_questions(auth_client, tokens, db_session, user, topic) -> None:
    question = make_question(db_session, topic)
    mark_seen(db_session, USER, [question.id], utc_now())

    response = ask(auth_client, tokens)

    assert_refused(response, "no_new_questions", db_session, 0)
    assert response.json()["message"] == "There are no new questions in this topic right now."


def test_two_left_of_the_limit_gives_two(auth_client, tokens, db_session, user, topic) -> None:
    add_questions(db_session, topic, 9)
    use_up(db_session, left=2)

    response = ask(auth_client, tokens)

    assert len(given(response)) == 2
    assert response.json()["usage"]["left"] == 0
    assert used(db_session) == LIMIT


def test_no_limit_left_is_409_daily_limit(auth_client, tokens, db_session, user, topic) -> None:
    add_questions(db_session, topic, 9)
    use_up(db_session, left=0)

    response = ask(auth_client, tokens)

    assert_refused(response, "daily_limit", db_session, LIMIT)
    assert response.json()["details"] == {"usedToday": LIMIT, "left": 0}


def test_a_chain_that_does_not_fit_the_limit_is_409_daily_limit(
    auth_client, tokens, db_session, user, topic
) -> None:
    root = make_question(db_session, topic)
    make_question(db_session, topic, depends_on=root.id)
    use_up(db_session, left=1)

    response = ask(auth_client, tokens)

    assert_refused(response, "daily_limit", db_session, LIMIT - 1)
    assert response.json()["details"] == {"usedToday": LIMIT - 1, "left": 1}


def test_questions_in_the_open_exam_are_never_given(
    auth_client, tokens, db_session, user, topic
) -> None:
    math = seeded_subject(db_session)
    answered, waiting, free, loose = add_questions(db_session, topic, 4)
    child_of_answered = make_question(db_session, topic, depends_on=answered.id)
    child_of_waiting = make_question(db_session, topic, depends_on=waiting.id)
    exam_of(db_session, user, math, [answered, waiting])
    in_exam = {answered.id, waiting.id}

    # A new set.
    fresh = ask(auth_client, tokens)
    assert set(given(fresh)) == {free.id, loose.id}

    # An older set, asked for by its id and by its topic.
    db_session.execute(delete(QuickSet))
    old = make_set(
        db_session, user, topic, [answered, child_of_answered, waiting, child_of_waiting, free]
    )
    make_answer(db_session, user, answered, kind="quick5", set_id=old.id)
    for response in (ask(auth_client, tokens, old.id), ask(auth_client, tokens)):
        assert given(response) == [free.id]
        body = response.json()
        assert body["id"] == str(old.id)
        assert body["answered"] == {answered.id: True}
        shown = [q for q in body["questions"]] + [b for q in body["questions"] for b in q["before"]]
        assert in_exam.isdisjoint(q["id"] for q in shown)


def test_a_set_with_nothing_left_to_show_makes_way(
    auth_client, tokens, db_session, user, topic
) -> None:
    bank = add_questions(db_session, topic, 7)
    old = make_set(db_session, user, topic, bank[:2])
    mark_seen(db_session, USER, [q.id for q in bank[:2]], utc_now())
    exam_of(db_session, user, seeded_subject(db_session), bank[:2])

    response = ask(auth_client, tokens)

    assert response.json()["id"] != str(old.id)
    assert set(given(response)) == {q.id for q in bank[2:]}


def test_the_level_and_topic_are_checked_first(
    auth_client, tokens, db_session, user, topic
) -> None:
    add_questions(db_session, topic, 5)
    make_topic(db_session, seeded_subject(db_session), slug="off", is_active=False)

    for changes in (
        {"topic": "nothing"},
        {"topic": "off"},
        {"subject": "english"},
        {"level": "middle_school"},
        {"id": "seven"},
        {"extra": 1},
    ):
        response = ask(auth_client, tokens, **changes)
        assert (response.status_code, response.json()["code"]) == (422, "validation"), changes

    level = db_session.scalar(select(Level).where(Level.slug == "college"))
    level.is_open = False
    db_session.flush()
    closed = ask(auth_client, tokens)
    assert (closed.status_code, closed.json()["code"]) == (422, "level_closed")
    assert used(db_session) == 0


def test_quick_5_needs_a_session_and_has_its_own_limit(
    auth_client, tokens, db_session, user, topic
) -> None:
    add_questions(db_session, topic, 5)
    assert auth_client.post("/api/learn/quick-5", json={}).status_code == 401

    statuses = [ask(auth_client, tokens).status_code for _ in range(11)]

    assert statuses == [200] * 10 + [429]


# --- Races: real connections and commits, cleaned up afterwards -------------


def quick_on(engine: Engine, topic: str, user_id: str):
    """Ask for a new Quick 5 on a connection of its own."""
    with Session(engine, expire_on_commit=False) as session:
        user = session.get_one(User, user_id)
        body = QuickFiveIn(id=uuid.uuid4(), level="college", subject="math", topic=topic)
        return start_quick_five(body, user, session, make_settings(), Response())


def test_two_requests_at_once_charge_once(db_engine: Engine) -> None:
    with committed_bank(db_engine, "user_quickrace1", 12) as bank:
        with Session(db_engine) as holding:
            assert lock_user(holding, bank.user_id)
            finish = in_threads(*[lambda: quick_on(db_engine, bank.topic, bank.user_id)] * 2)
            wait_for_lock_waits(db_engine, 2)
        first, second = finish()

        assert first.id == second.id
        assert [q.id for q in first.questions] == [q.id for q in second.questions]
        with Session(db_engine) as session:
            assert used(session, bank.user_id) == 5


def test_quick_5_and_an_exam_start_at_once_share_no_question(db_engine: Engine) -> None:
    def practice() -> uuid.UUID:
        start = CreateExam(
            level="college",
            type="subject",
            subject="math",
            per_subject=10,
            timed=False,
            mode="practice",
            topic=bank.topic,
            turnstile_token="tok",
        )
        with Session(db_engine, expire_on_commit=False) as session:
            user = session.get_one(User, bank.user_id)
            return create_exam(start, user, session, make_settings()).id

    with committed_bank(db_engine, "user_quickrace2", 15) as bank:
        with Session(db_engine) as holding:
            assert lock_user(holding, bank.user_id)
            finish = in_threads(practice, lambda: quick_on(db_engine, bank.topic, bank.user_id))
            wait_for_lock_waits(db_engine, 2)
        exam_id, quick = finish()

        with Session(db_engine) as session:
            in_exam = set(
                session.scalars(select(ExamItem.question_id).where(ExamItem.exam_id == exam_id))
            )
            charged = session.scalar(
                select(UsageDay.questions).where(UsageDay.user_id == bank.user_id)
            )
        assert (len(in_exam), len(quick.questions), charged) == (10, 5, 15)
        assert in_exam.isdisjoint(q.id for q in quick.questions)


def test_a_quick_5_waits_for_a_bank_load_without_a_deadlock(db_engine: Engine) -> None:
    """The load locks questions in id order, so a Quick 5 must take them in that order too."""
    with committed_bank(db_engine, "user_quickrace4", 2) as bank:
        first_id, last_id = bank.question_ids
        with Session(db_engine) as session:
            # A chain is given out root first: here, the other way round than by id.
            session.get_one(Question, first_id).depends_on = last_id
            session.commit()
        with Session(db_engine) as loading:
            for question_id in bank.question_ids:
                loading.execute(
                    select(Question.id).where(Question.id == question_id).with_for_update()
                )
                if question_id == first_id:
                    finish = in_threads(lambda: quick_on(db_engine, bank.topic, bank.user_id))
                    wait_for_lock_waits(db_engine)
        [quick] = finish()

    assert [q.id for q in quick.questions] == [last_id, first_id]


def test_a_quick_5_during_deletion_is_404_no_account(db_engine: Engine) -> None:
    with committed_bank(db_engine, "user_quickrace3", 5) as bank:
        with Session(db_engine) as deleting:
            deleting.execute(delete(User).where(User.clerk_id == bank.user_id))
            deleting.execute(insert(DeletedUser).values(clerk_id=bank.user_id))
            finish = in_threads(lambda: quick_on(db_engine, bank.topic, bank.user_id))
            wait_for_lock_waits(db_engine)
            deleting.commit()
        [error] = finish()

    assert isinstance(error, AppError)
    assert (error.status_code, error.code) == (404, "no_account")
