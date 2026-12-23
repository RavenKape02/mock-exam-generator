"""Saving what the phone sends: POST /api/learn/sync."""

from __future__ import annotations

import uuid
from datetime import UTC, date, datetime, timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, delete, insert, select
from sqlalchemy.orm import Session

from oplan_api.errors import AppError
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
from oplan_api.routers.learn import sync
from oplan_api.schemas.learn import SyncIn
from oplan_api.services.learn import sync as sync_service
from oplan_api.services.learn.review_list import reviewed_today
from oplan_api.services.timeutil import local_day, utc_now
from tests.conftest import make_settings
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import (
    TZ,
    committed_bank,
    in_threads,
    make_answer,
    make_finish,
    make_review,
    make_set,
    today,
    wait_for_lock_waits,
)
from tests.tokens import TokenFactory

USER = "user_syncer1"
LESSON = "college/math/algebra/1-like-terms"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="algebra")


@pytest.fixture
def question(db_session: Session, topic: Topic) -> Question:
    """A question with key B."""
    return make_question(db_session, topic)


@pytest.fixture
def quick(db_session: Session, user: User, topic: Topic, question: Question) -> QuickSet:
    return make_set(db_session, user, topic, [question, make_question(db_session, topic)])


def _item(kind: str, at: datetime | None, **fields: Any) -> dict[str, Any]:
    return {
        "kind": kind,
        "id": str(uuid.uuid4()),
        "at": (at or utc_now()).isoformat(),
        **{key: str(v) if isinstance(v, uuid.UUID) else v for key, v in fields.items()},
    }


def review_answer(question_id: str, chosen: str = "B", at: datetime | None = None, **fields):
    return _item("review", at, questionId=question_id, chosen=chosen, **fields)


def quick_answer(quick: QuickSet, n: int = 0, chosen: str = "B", at=None, **fields):
    values = {"setId": quick.id, "questionId": quick.question_ids[n], "chosen": chosen, **fields}
    return _item("quick5", at, **values)


def lesson_answer(correct: bool = True, at=None, **fields):
    return _item("lesson", at, **{"lessonId": LESSON, "stepId": "s3", "correct": correct, **fields})


def review_finish(at=None, **fields):
    return _item("review", at, **{"level": "college", **fields})


def send(client: TestClient, tokens: TokenFactory, answers=(), finishes=(), sent_at=None, sub=USER):
    body = {
        "sentAt": (sent_at or utc_now()).isoformat(),
        "answers": list(answers),
        "finishes": list(finishes),
    }
    return client.post("/api/learn/sync", json=body, headers=tokens.headers(sub))


def assert_saved(response, *items: dict[str, Any]) -> None:
    assert response.status_code == 200, response.json()
    assert response.json() == {"saved": [i["id"] for i in items], "rejected": []}


def answers(session: Session, user_id: str = USER) -> list[LearnAnswer]:
    return list(
        session.scalars(
            select(LearnAnswer)
            .where(LearnAnswer.user_id == user_id)
            .order_by(LearnAnswer.answered_at)
            .execution_options(populate_existing=True)
        )
    )


def finishes(session: Session) -> list[LearnFinish]:
    return list(session.scalars(select(LearnFinish).where(LearnFinish.user_id == USER)))


def listed(session: Session, question_id: str) -> tuple[int, date | None] | None:
    row = session.get(ReviewItem, (USER, question_id), populate_existing=True)
    return None if row is None else (row.stage, row.due_on)


def in_days(days: int) -> date:
    return today() + timedelta(days=days)


def test_a_batch_is_saved(auth_client, tokens, db_session, user, topic, question, quick) -> None:
    make_review(db_session, user, question)
    given = [review_answer(question.id), quick_answer(quick, 1), lesson_answer()]
    done = [
        review_finish(),
        _item("quick5", None, id=quick.id),
        _item("lesson", None, lessonId=LESSON),
    ]

    assert_saved(send(auth_client, tokens, given, done), *given, *done)

    level_id = seeded_subject(db_session).level_id
    by_kind = {a.kind: a for a in answers(db_session)}
    assert set(by_kind) == {"review", "quick5", "lesson"}
    assert {(a.subject_id, a.topic_id) for a in by_kind.values()} == {(topic.subject_id, topic.id)}
    assert (by_kind["quick5"].set_id, by_kind["quick5"].chosen) == (quick.id, "B")
    lesson = by_kind["lesson"]
    assert (lesson.lesson_id, lesson.step_id, lesson.is_correct) == (LESSON, "s3", True)
    saved = {f.kind: (f.level_id, f.topic_id, f.lesson_id) for f in finishes(db_session)}
    assert saved == {
        "review": (level_id, None, None),
        "quick5": (level_id, topic.id, None),
        "lesson": (level_id, topic.id, LESSON),
    }


def test_a_resend_changes_nothing(
    auth_client, tokens, db_session, user, topic, question, quick
) -> None:
    due, wrong = make_question(db_session, topic), make_question(db_session, topic)
    for reviewed in (due, wrong):
        make_review(db_session, user, reviewed)
    given = [
        review_answer(due.id),
        review_answer(wrong.id, "A"),
        quick_answer(quick, chosen="C"),
        lesson_answer(),
    ]
    done = [review_finish(), _item("quick5", None, id=quick.id)]

    def state() -> list[object]:
        rows = [(a.id, a.is_correct, a.answered_at) for a in answers(db_session)]
        places = [listed(db_session, q.id) for q in (due, wrong, question)]
        return [rows, places, sorted(f.id for f in finishes(db_session))]

    assert_saved(send(auth_client, tokens, given, done), *given, *done)
    first = state()
    assert_saved(
        send(auth_client, tokens, given, done, utc_now() + timedelta(days=1)), *given, *done
    )

    assert state() == first
    assert first[1] == [(1, in_days(3)), (0, in_days(1)), (0, in_days(1))]
    assert (len(first[0]), len(first[2])) == (4, 2)


def test_the_server_grades_bank_answers(
    auth_client, tokens, db_session, user, topic, question, quick
) -> None:
    make_review(db_session, user, question)
    given = [review_answer(question.id, "A"), quick_answer(quick, 1, "D")]

    assert_saved(send(auth_client, tokens, given), *given)
    claimed = send(auth_client, tokens, [review_answer(question.id, "A", correct=True)])

    assert [a.is_correct for a in answers(db_session)] == [False, False]
    assert claimed.status_code == 422


def test_a_late_answer_does_not_undo_a_newer_one(
    auth_client, tokens, db_session, user, question
) -> None:
    make_review(db_session, user, question, in_days(-3))
    now = utc_now()

    send(auth_client, tokens, [review_answer(question.id, at=now)], sent_at=now)
    late = review_answer(question.id, "A", at=now - timedelta(days=2))
    assert_saved(send(auth_client, tokens, [late], sent_at=now), late)

    assert listed(db_session, question.id) == (1, in_days(3))
    assert [a.is_correct for a in answers(db_session)] == [False, True]


def test_an_answer_counts_on_the_day_it_was_given(
    auth_client, tokens, db_session, user, question
) -> None:
    make_review(db_session, user, question, in_days(-3))
    now = utc_now()
    then = now - timedelta(days=2)

    send(
        auth_client,
        tokens,
        [review_answer(question.id, at=then)],
        [review_finish(at=then)],
        sent_at=now,
    )

    assert listed(db_session, question.id) == (1, in_days(1))
    level_id = seeded_subject(db_session).level_id
    assert reviewed_today(db_session, USER, level_id, in_days(-2), TZ) == 1
    assert reviewed_today(db_session, USER, level_id, today(), TZ) == 0
    assert [local_day(f.finished_at, TZ) for f in finishes(db_session)] == [in_days(-2)]


def test_client_times_are_clamped(auth_client, tokens, db_session, user, topic) -> None:
    now = utc_now()
    first = datetime(1970, 1, 1, tzinfo=UTC)
    last = datetime(9999, 12, 31, 23, 59, 59, tzinfo=UTC)
    cases = [
        (now + timedelta(hours=3), now, timedelta(0)),
        (now - timedelta(days=30), now, timedelta(days=7)),
        (first, first, timedelta(0)),
        (last - timedelta(hours=1), last, timedelta(hours=1)),
        (first, last, timedelta(days=7)),
        (last, first, timedelta(0)),
    ]

    for at, sent_at, age in cases:
        item = lesson_answer(at=at)
        assert_saved(send(auth_client, tokens, [item], sent_at=sent_at), item)
        [saved] = [a for a in answers(db_session) if str(a.id) == item["id"]]
        assert abs((utc_now() - age) - saved.answered_at) < timedelta(seconds=30)


def test_a_slow_phone_clock_still_counts_today(
    auth_client, tokens, db_session, user, question
) -> None:
    make_review(db_session, user, question)
    phone = utc_now() - timedelta(days=2)

    send(
        auth_client,
        tokens,
        [review_answer(question.id, at=phone)],
        [review_finish(at=phone)],
        sent_at=phone,
    )

    assert listed(db_session, question.id) == (1, in_days(3))
    level_id = seeded_subject(db_session).level_id
    assert reviewed_today(db_session, USER, level_id, today(), TZ) == 1
    assert [local_day(f.finished_at, TZ) for f in finishes(db_session)] == [today()]


def test_a_fast_phone_clock_keeps_yesterday(
    auth_client, tokens, db_session, user, question
) -> None:
    make_review(db_session, user, question, in_days(-1))
    phone = utc_now() + timedelta(days=1)

    send(
        auth_client,
        tokens,
        [review_answer(question.id, at=phone - timedelta(days=1))],
        sent_at=phone,
    )

    assert [local_day(a.answered_at, TZ) for a in answers(db_session)] == [in_days(-1)]
    assert listed(db_session, question.id) == (1, in_days(2))


def test_the_first_review_answer_of_a_day_wins(
    auth_client, tokens, db_session, user, question
) -> None:
    make_review(db_session, user, question)
    first, second = review_answer(question.id), review_answer(question.id, "A")

    assert_saved(send(auth_client, tokens, [first]), first)
    assert_saved(send(auth_client, tokens, [second]), second)

    assert [a.is_correct for a in answers(db_session)] == [True]
    assert listed(db_session, question.id) == (1, in_days(3))


def test_the_first_quick_5_answer_wins(
    auth_client, tokens, db_session, user, question, quick
) -> None:
    first, second = quick_answer(quick), quick_answer(quick, chosen="A")

    assert_saved(send(auth_client, tokens, [first, second]), first, second)

    assert [a.is_correct for a in answers(db_session)] == [True]
    assert listed(db_session, question.id) is None


def test_a_wrong_quick_5_answer_enters_the_review_list(
    auth_client, tokens, db_session, user, question, quick
) -> None:
    send(auth_client, tokens, [quick_answer(quick, 0, "A"), quick_answer(quick, 1, "B")])

    assert listed(db_session, question.id) == (0, in_days(1))
    assert listed(db_session, quick.question_ids[1]) is None


def test_a_right_quick_5_answer_never_moves_a_review(
    auth_client, tokens, db_session, user, question, quick
) -> None:
    make_review(db_session, user, question)

    send(auth_client, tokens, [quick_answer(quick)])

    assert listed(db_session, question.id) == (0, today())


def test_a_quick_5_finishes_once(auth_client, tokens, db_session, user, quick) -> None:
    first, again = (_item("quick5", None, id=quick.id) for _ in range(2))

    assert_saved(send(auth_client, tokens, finishes=[first]), first)
    assert_saved(send(auth_client, tokens, finishes=[again]), again)

    assert [f.id for f in finishes(db_session)] == [quick.id]


def test_a_lesson_step_never_enters_the_review_list(
    auth_client, tokens, db_session, user, topic
) -> None:
    given = [lesson_answer(correct=False), lesson_answer(correct=False, stepId="s4")]

    assert_saved(send(auth_client, tokens, given), *given)

    assert [a.is_correct for a in answers(db_session)] == [False, False]
    assert db_session.scalars(select(ReviewItem)).all() == []


def test_a_right_answer_before_it_is_due_moves_nothing(
    auth_client, tokens, db_session, user, question
) -> None:
    make_review(db_session, user, question, in_days(2), stage=1)
    given = review_answer(question.id)

    assert_saved(send(auth_client, tokens, [given]), given)

    assert listed(db_session, question.id) == (1, in_days(2))
    assert len(answers(db_session)) == 1


def test_a_question_retired_on_the_way_is_still_graded(
    auth_client, tokens, db_session, user, topic
) -> None:
    retired = make_question(db_session, topic, status="inactive")
    make_review(db_session, user, retired)
    given = review_answer(retired.id)

    assert_saved(send(auth_client, tokens, [given]), given)

    assert listed(db_session, retired.id) == (1, in_days(3))


@pytest.mark.parametrize(
    "code",
    ["not_on_list", "not_in_set", "not_an_option", "unknown_topic", "unknown_set", "other_finish"],
)
def test_one_bad_item_does_not_block_the_rest(
    auth_client, tokens, db_session, user, topic, question, quick, code
) -> None:
    due = make_question(db_session, topic)
    make_review(db_session, user, due)
    bad: dict[str, Any] = {}
    bad_finish: dict[str, Any] = {}
    match code:
        case "not_on_list":
            bad = review_answer(question.id)
        case "not_in_set":
            bad = quick_answer(quick, questionId=due.id)
        case "not_an_option":  # the questions have four options
            bad = quick_answer(quick, chosen="E")
        case "unknown_topic":
            bad = lesson_answer(lessonId="college/math/nothing/1-like-terms")
        case "unknown_set":
            bad = quick_answer(quick, setId=uuid.uuid4())
        case "other_finish":
            code = "unknown_set"
            bad_finish = _item("quick5", None)
    good, last = review_answer(due.id), review_finish()

    response = send(
        auth_client,
        tokens,
        [*([bad] if bad else []), good],
        [*([bad_finish] if bad_finish else []), last],
    )

    assert response.status_code == 200
    body = response.json()
    assert body["saved"] == [good["id"], last["id"]]
    assert body["rejected"] == [{"id": (bad or bad_finish)["id"], "code": code}]
    assert [str(a.id) for a in answers(db_session)] == [good["id"]]
    assert [str(f.id) for f in finishes(db_session)] == [last["id"]]


def test_another_students_set_is_unknown(
    auth_client, tokens, db_session, user, topic, question
) -> None:
    theirs = make_set(db_session, make_user(db_session), topic, [question])

    response = send(
        auth_client, tokens, [quick_answer(theirs)], [_item("quick5", None, id=theirs.id)]
    )

    assert [r["code"] for r in response.json()["rejected"]] == ["unknown_set"] * 2
    assert (answers(db_session), finishes(db_session)) == ([], [])


def test_items_past_the_daily_ceiling_are_dropped(
    auth_client, tokens, db_session, user, topic, question, monkeypatch
) -> None:
    monkeypatch.setattr(sync_service, "DAILY_ROWS", 3)
    yesterday = utc_now() - timedelta(days=1)
    make_answer(db_session, user, question, created_at=yesterday)  # not from today
    make_finish(db_session, user, seeded_subject(db_session).level_id)
    make_review(db_session, user, question)
    given = [lesson_answer(), lesson_answer(), review_answer(question.id, "A")]
    done = [review_finish()]

    assert_saved(send(auth_client, tokens, given, done), *given, *done)

    assert len(answers(db_session)) == 3
    assert len(finishes(db_session)) == 1
    assert listed(db_session, question.id) == (0, today())  # the dropped answer moved nothing


@pytest.mark.parametrize(
    "bad",
    [
        {"lessonId": "college/math/algebra"},
        {"lessonId": "college/math/algebra/like-terms"},
        {"lessonId": "middle_school/math/algebra/1-like-terms"},
        {"lessonId": LESSON + "\n"},
        {"stepId": "S 3"},
        {"at": "2026-12-23T10:00:00"},
        {"correct": "yes"},
        {"kind": "exam"},
        {"id": "seven"},
    ],
)
def test_a_malformed_item_is_422(auth_client, tokens, db_session, user, topic, bad) -> None:
    response = send(auth_client, tokens, [{**lesson_answer(), **bad}])

    assert (response.status_code, response.json()["code"]) == (422, "validation")
    assert answers(db_session) == []


def test_a_batch_has_a_size_and_a_send_time(auth_client, tokens, user, topic) -> None:
    assert send(auth_client, tokens).json() == {"saved": [], "rejected": []}
    assert send(auth_client, tokens, [lesson_answer() for _ in range(51)]).status_code == 422
    assert send(auth_client, tokens, (), [review_finish() for _ in range(21)]).status_code == 422
    no_time = auth_client.post("/api/learn/sync", json={}, headers=tokens.headers(USER))
    assert no_time.status_code == 422
    assert auth_client.post("/api/learn/sync", json={}).status_code == 401


def test_a_sync_during_deletion_is_404_no_account(db_engine: Engine) -> None:
    def send_one() -> object:
        body = SyncIn.model_validate(
            {"sentAt": utc_now(), "finishes": [review_finish()]}, by_alias=True
        )
        with Session(db_engine, expire_on_commit=False) as session:
            student = session.get_one(User, bank.user_id)
            return sync(body, student, session, make_settings())

    with committed_bank(db_engine, "user_syncrace1", 1) as bank:
        with Session(db_engine) as deleting:
            deleting.execute(delete(User).where(User.clerk_id == bank.user_id))
            deleting.execute(insert(DeletedUser).values(clerk_id=bank.user_id))
            finish = in_threads(send_one)
            wait_for_lock_waits(db_engine)
            deleting.commit()
        [error] = finish()

    assert isinstance(error, AppError)
    assert (error.status_code, error.code) == (404, "no_account")
