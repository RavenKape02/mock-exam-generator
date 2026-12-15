"""DELETE /api/exams/{id}: abandoning an in-progress exam."""

import uuid
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import SeenQuestion, UsageDay, User
from oplan_api.services.exam_create import in_progress_exam_id
from oplan_api.services.timeutil import local_day, utc_now
from tests.conftest import make_settings
from tests.factories import make_user
from tests.papers import PaperExam, paper_exam
from tests.tokens import TokenFactory

USER = "user_quitter1"
PRACTICE = {"mode": "practice", "source": "fresh", "timed": False}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    return paper_exam(db_session, user)


def abandon(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.delete(f"/api/exams/{exam_id}", headers=tokens.headers(sub))


def save(client: TestClient, tokens: TokenFactory, exam_id: object, **progress: object) -> None:
    response = client.put(
        f"/api/exams/{exam_id}/progress",
        json={"timerOn": False, **progress},
        headers=tokens.headers(USER),
    )
    assert response.status_code == 204, response.json()


def seen(session: Session) -> dict[str, int]:
    rows = session.execute(
        select(SeenQuestion.question_id, SeenQuestion.times_seen).where(
            SeenQuestion.user_id == USER
        )
    )
    return {question_id: times for question_id, times in rows}


def test_abandoning_frees_the_slot_but_keeps_the_charge(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    today = local_day(utc_now(), make_settings().tz)
    db_session.add(UsageDay(user_id=USER, day=today, questions=5))
    db_session.flush()

    response = abandon(auth_client, tokens, built.exam.id)

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.status == "abandoned"
    assert built.exam.abandoned_at is not None
    assert in_progress_exam_id(db_session, USER) is None
    # The daily limit is not refunded.
    assert db_session.get(UsageDay, (USER, today)).questions == 5
    listed = auth_client.get("/api/exams", headers=tokens.headers(USER)).json()["items"]
    assert listed == []


def test_abandoning_twice_is_harmless(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    abandon(auth_client, tokens, built.exam.id)
    db_session.refresh(built.exam)
    first_time = built.exam.abandoned_at

    response = abandon(auth_client, tokens, built.exam.id)

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.abandoned_at == first_time


def test_an_abandoned_exam_can_no_longer_be_taken(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    abandon(auth_client, tokens, built.exam.id)
    headers = tokens.headers(USER)

    paper = auth_client.get(f"/api/exams/{built.exam.id}/paper", headers=headers)
    progress = auth_client.put(
        f"/api/exams/{built.exam.id}/progress", json={"timerOn": False}, headers=headers
    )

    assert paper.status_code == progress.status_code == 409
    assert paper.json()["code"] == progress.json()["code"] == "exam_abandoned"


def test_a_submitted_exam_cannot_be_abandoned(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, status="done", submitted_at=utc_now())

    response = abandon(auth_client, tokens, built.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_done"
    db_session.refresh(built.exam)
    assert built.exam.status == "done"


def test_only_the_owner_can_abandon(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    response = abandon(auth_client, tokens, built.exam.id, sub="user_other3")

    assert response.status_code == 404
    db_session.refresh(built.exam)
    assert built.exam.status == "in_progress"


@pytest.mark.parametrize("exam_id", [uuid.uuid4(), "not-a-uuid"])
def test_abandoning_a_missing_exam_is_404(
    auth_client: TestClient, tokens: TokenFactory, exam_id: object
) -> None:
    assert abandon(auth_client, tokens, exam_id).status_code == 404


def test_abandoning_needs_a_session(auth_client: TestClient, built: PaperExam) -> None:
    assert auth_client.delete(f"/api/exams/{built.exam.id}").status_code == 401


def test_discard_marks_answered_flagged_and_current_as_seen(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    ids = built.ids
    save(
        auth_client,
        tokens,
        built.exam.id,
        answers={ids[0]: "B", ids[1]: None},
        flags=[ids[2]],
        current=3,
    )

    assert abandon(auth_client, tokens, built.exam.id).status_code == 204

    # Answered (0), flagged (2) and open (3). The blank answer (1) and the
    # question never reached (4) stay unseen.
    assert seen(db_session) == {ids[0]: 1, ids[2]: 1, ids[3]: 1}
    row = db_session.get(SeenQuestion, (USER, ids[0]))
    db_session.refresh(built.exam)
    assert row.first_seen_at == row.last_seen_at
    assert row.last_seen_at >= built.exam.abandoned_at


def test_discard_with_no_saved_progress_marks_only_the_first_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    assert abandon(auth_client, tokens, built.exam.id).status_code == 204

    assert seen(db_session) == {built.ids[0]: 1}


def test_discard_bumps_a_question_seen_in_an_earlier_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    earlier = utc_now() - timedelta(days=3)
    db_session.add(
        SeenQuestion(
            user_id=USER,
            question_id=built.ids[1],
            first_seen_at=earlier,
            last_seen_at=earlier,
        )
    )
    db_session.flush()
    save(auth_client, tokens, built.exam.id, current=1)

    abandon(auth_client, tokens, built.exam.id)

    assert seen(db_session) == {built.ids[1]: 2}
    row = db_session.get(SeenQuestion, (USER, built.ids[1]))
    db_session.refresh(row)
    assert row.first_seen_at == earlier
    assert row.last_seen_at > earlier


def test_repeat_discard_does_not_bump_times_seen_twice(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    save(auth_client, tokens, built.exam.id, answers={built.ids[2]: "A"}, current=2)

    first = abandon(auth_client, tokens, built.exam.id)
    second = abandon(auth_client, tokens, built.exam.id)

    assert first.status_code == second.status_code == 204
    assert seen(db_session) == {built.ids[2]: 1}


def test_discard_skips_checked_practice_items(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    practice = paper_exam(db_session, user, **PRACTICE)
    ids = practice.ids
    headers = tokens.headers(USER)
    for index in (0, 1):
        checked = auth_client.post(
            f"/api/exams/{practice.exam.id}/items/{index}/check",
            json={"chosen": "B"},
            headers=headers,
        )
        assert checked.status_code == 200, checked.json()
    save(
        auth_client,
        tokens,
        practice.exam.id,
        answers={ids[0]: "B", ids[1]: "B", ids[2]: "C"},
        flags=[ids[1]],
        current=1,
    )

    assert abandon(auth_client, tokens, practice.exam.id).status_code == 204

    # Check marked 0 and 1 once; the discard adds only the unchecked answer (2).
    assert seen(db_session) == {ids[0]: 1, ids[1]: 1, ids[2]: 1}


def test_discard_ignores_saved_ids_that_are_not_in_the_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    built.exam.progress = {"answers": {"not-in-this-exam": "A"}, "flags": ["nope"], "current": 99}
    db_session.flush()

    assert abandon(auth_client, tokens, built.exam.id).status_code == 204

    assert seen(db_session) == {}
