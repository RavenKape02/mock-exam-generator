"""POST /api/exams/{id}/submit: grading, blanks, seen questions and repeat submits."""

from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, ExamSubjectScore, ExamTopicResult, SeenQuestion, User
from oplan_api.services.timeutil import utc_now
from tests.factories import make_user
from tests.papers import PaperExam, paper_exam
from tests.tokens import TokenFactory

USER = "user_submit1"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    # Saved once with the whole 5 minutes left, so a submit's time left is never above it.
    return paper_exam(db_session, user, progress={"answers": {}, "timerOn": True}, ms_left=300_000)


def submit(client: TestClient, tokens: TokenFactory, exam_id: object, body: dict, sub: str = USER):
    return client.post(f"/api/exams/{exam_id}/submit", json=body, headers=tokens.headers(sub))


def answers_for(built: PaperExam) -> dict[str, str | None]:
    """Math: right, right. Science: right, wrong, blank."""
    first, second, third, fourth, fifth = built.ids
    return {first: "B", second: "E", third: "B", fourth: "A", fifth: None}


def test_submit_grades_the_exam_and_returns_its_record(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    body = {"answers": answers_for(built), "msLeft": 120_000, "reason": "submit"}

    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200
    record = response.json()
    assert record["status"] == "done"
    assert record["submittedAt"] is not None
    assert record["subjects"] == [
        {"slug": "math", "correct": 2, "total": 2},
        {"slug": "science", "correct": 1, "total": 3},
    ]
    assert [(t["subject"], t["correct"], t["total"]) for t in record["topics"]] == [
        ("math", 2, 2),
        ("science", 1, 3),
    ]
    assert record["answered"] == 4  # the blank fifth question does not count
    assert "msLeft" not in record
    db_session.refresh(built.exam)
    assert built.exam.status == "done"
    assert built.exam.submit_reason == "submit"
    assert built.exam.ms_left == 120_000
    assert built.exam.progress == {}


def test_every_answer_is_saved_with_the_key_at_grading_time(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built.exam.id, {"answers": answers_for(built), "reason": "submit"})
    built.questions[0].key = "C"  # an admin fixes a key later
    db_session.flush()

    rows = db_session.execute(
        select(Answer.position, Answer.chosen, Answer.key, Answer.is_correct)
        .where(Answer.exam_id == built.exam.id)
        .order_by(Answer.position)
    ).all()

    assert [tuple(row) for row in rows] == [
        (0, "B", "B", True),
        (1, "E", "E", True),
        (2, "B", "B", True),
        (3, "A", "B", False),
        (4, None, "B", False),
    ]
    again = auth_client.get("/api/exams?status=done", headers=tokens.headers(USER)).json()
    assert again["items"][0]["subjects"][0] == {"slug": "math", "correct": 2, "total": 2}


def test_blanks_missing_answers_and_foreign_labels_count_as_wrong(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    first = built.ids[0]
    # "E" is a valid label in general, but not one of the first question's four options.
    response = submit(
        auth_client, tokens, built.exam.id, {"answers": {first: "E"}, "reason": "time-up"}
    )

    assert response.status_code == 200
    assert response.json()["subjects"] == [
        {"slug": "math", "correct": 0, "total": 2},
        {"slug": "science", "correct": 0, "total": 3},
    ]
    chosen = db_session.scalars(select(Answer.chosen).where(Answer.exam_id == built.exam.id))
    assert set(chosen) == {None}
    db_session.refresh(built.exam)
    assert built.exam.submit_reason == "time-up"
    assert built.exam.ms_left is None


def test_topic_results_carry_the_user_for_the_weak_topic_weights(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built.exam.id, {"answers": answers_for(built), "reason": "submit"})

    results = db_session.scalars(
        select(ExamTopicResult).where(ExamTopicResult.exam_id == built.exam.id)
    ).all()

    assert {(r.user_id, r.correct, r.total) for r in results} == {(USER, 2, 2), (USER, 1, 3)}


def test_submit_marks_every_question_seen_and_counts_repeats(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam, user: User
) -> None:
    earlier = utc_now() - timedelta(days=3)
    db_session.add(
        SeenQuestion(
            user_id=USER,
            question_id=built.ids[0],
            first_seen_at=earlier,
            last_seen_at=earlier,
            times_seen=2,
        )
    )
    db_session.flush()

    submit(auth_client, tokens, built.exam.id, {"answers": {}, "reason": "submit"})

    seen = {
        row.question_id: row
        for row in db_session.scalars(select(SeenQuestion).where(SeenQuestion.user_id == USER))
    }
    assert set(seen) == set(built.ids)
    repeat = seen[built.ids[0]]
    db_session.refresh(repeat)
    assert repeat.times_seen == 3
    assert repeat.first_seen_at == earlier
    assert repeat.last_seen_at > earlier
    fresh = seen[built.ids[1]]
    assert fresh.times_seen == 1
    assert fresh.first_seen_at == fresh.last_seen_at


def test_time_left_is_capped_at_the_exams_time(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    """A huge msLeft (past the INTEGER column) is capped, not a 500; the exam has 5 minutes."""
    body = {"answers": {}, "msLeft": 3_000_000_000, "reason": "submit"}

    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200
    db_session.refresh(built.exam)
    assert built.exam.ms_left == 300_000


def save_running(
    client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    built: PaperExam,
    *,
    ms_left: int,
    ago: timedelta,
) -> None:
    """Save progress with the clock running (math begun, timer on), then age it."""
    progress = {
        "answers": {},
        "current": 0,
        "startedSubjects": ["math"],
        "timerOn": True,
        "msLeft": ms_left,
    }
    saved = client.put(
        f"/api/exams/{built.exam.id}/progress", json=progress, headers=tokens.headers(USER)
    )
    assert saved.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.progress_saved_at is not None
    built.exam.progress_saved_at -= ago
    db_session.commit()


def test_a_submit_with_the_timer_off_is_not_timed_throughout(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    body = {"answers": answers_for(built), "msLeft": None, "reason": "submit"}

    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200
    db_session.refresh(built.exam)
    assert built.exam.ms_left is None
    assert built.exam.timer_interrupted is True


def test_an_untimed_exam_submitted_with_the_timer_off_is_not_marked(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, timed=False)

    response = submit(auth_client, tokens, built.exam.id, {"answers": {}, "reason": "submit"})

    assert response.status_code == 200
    db_session.refresh(built.exam)
    assert built.exam.timer_interrupted is False


def test_a_late_time_up_submit_after_an_offline_gap_is_accepted_and_not_marked(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    # Last save with 20 s left, then the phone went offline; time ran out and the
    # page submits an hour later, once it is back online.
    save_running(auth_client, tokens, db_session, built, ms_left=20_000, ago=timedelta(hours=1))

    body = {"answers": answers_for(built), "msLeft": 0, "reason": "time-up"}
    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200
    db_session.refresh(built.exam)
    assert built.exam.status == "done"
    assert built.exam.submit_reason == "time-up"
    assert built.exam.ms_left == 0
    assert built.exam.timer_interrupted is False


def test_time_left_on_submit_is_bounded_by_the_servers_clock(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    save_running(auth_client, tokens, db_session, built, ms_left=250_000, ago=timedelta(seconds=40))

    # The page says no time passed since its last save, 40 s ago.
    body = {"answers": {}, "msLeft": 260_000, "reason": "submit"}
    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200
    db_session.refresh(built.exam)
    assert 210_000 <= built.exam.ms_left <= 215_000
    assert built.exam.timer_interrupted is False


def test_a_submit_with_the_clock_held_past_zero_is_accepted_and_marked(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    # The page saved 70 s ago with 2 s left, and still claims time left.
    save_running(auth_client, tokens, db_session, built, ms_left=2_000, ago=timedelta(seconds=70))

    body = {"answers": answers_for(built), "msLeft": 2_000, "reason": "submit"}
    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200
    db_session.refresh(built.exam)
    assert built.exam.status == "done"
    assert built.exam.ms_left == 0
    assert built.exam.timer_interrupted is True


def test_a_repeat_submit_returns_the_same_record_and_changes_nothing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    first = submit(
        auth_client, tokens, built.exam.id, {"answers": answers_for(built), "reason": "submit"}
    )

    again = submit(
        auth_client,
        tokens,
        built.exam.id,
        {"answers": dict.fromkeys(built.ids, "A"), "msLeft": 5, "reason": "time-up"},
    )

    assert again.status_code == 200
    assert again.json() == first.json()
    answers = db_session.scalar(
        select(Answer.chosen).where(Answer.exam_id == built.exam.id, Answer.position == 0)
    )
    assert answers == "B"
    scores = db_session.scalars(
        select(ExamSubjectScore).where(ExamSubjectScore.exam_id == built.exam.id)
    ).all()
    assert len(scores) == 2
    times = db_session.scalars(select(SeenQuestion.times_seen).where(SeenQuestion.user_id == USER))
    assert set(times) == {1}


def flagged_rows(session: Session, built: PaperExam) -> list[bool]:
    return list(
        session.scalars(
            select(Answer.flagged).where(Answer.exam_id == built.exam.id).order_by(Answer.position)
        )
    )


def test_the_flags_sent_at_submit_are_kept_on_the_answers(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    # The last save had another flag; the flags sent with the submit are the ones kept.
    built.exam.progress = {"answers": {}, "flags": [built.ids[2]], "timerOn": True}
    db_session.commit()
    flags = [built.ids[1], built.ids[4], built.ids[1]]  # a repeat counts once
    body = {"answers": answers_for(built), "flags": flags, "reason": "submit"}

    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200, response.json()
    assert flagged_rows(db_session, built) == [False, True, False, False, True]


@pytest.mark.parametrize(
    ("sent", "expected"),
    [
        pytest.param({}, [False, False, True, True, False], id="missing"),
        pytest.param({"flags": None}, [False, False, True, True, False], id="null"),
        pytest.param({"flags": []}, [False] * 5, id="none-flagged"),
    ],
)
def test_a_submit_without_flags_keeps_the_flags_of_the_last_save(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    built: PaperExam,
    sent: dict,
    expected: list[bool],
) -> None:
    """An older page sends no flags; an empty list means the student flagged nothing."""
    built.exam.progress = {"answers": {}, "flags": built.ids[2:4], "timerOn": True}
    db_session.commit()

    response = submit(
        auth_client, tokens, built.exam.id, {"answers": {}, "reason": "submit", **sent}
    )

    assert response.status_code == 200, response.json()
    assert flagged_rows(db_session, built) == expected
    db_session.refresh(built.exam)
    assert built.exam.progress == {}


def test_flags_for_questions_outside_the_exam_are_ignored(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    body = {"answers": {}, "flags": ["not-in-this-exam", built.ids[0]], "reason": "time-up"}

    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 200, response.json()
    assert flagged_rows(db_session, built) == [True, False, False, False, False]


def test_flags_are_kept_on_the_answers_a_practice_check_wrote(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    practice = paper_exam(db_session, user, mode="practice", source="fresh", timed=False)
    for index in (0, 2):
        checked = auth_client.post(
            f"/api/exams/{practice.exam.id}/items/{index}/check",
            json={"chosen": "B"},
            headers=tokens.headers(USER),
        )
        assert checked.status_code == 200, checked.json()
    # Flag the first checked item and an unchecked one; the second checked item is not flagged.
    body = {"answers": {}, "flags": [practice.ids[0], practice.ids[3]], "reason": "submit"}

    response = submit(auth_client, tokens, practice.exam.id, body)

    assert response.status_code == 200, response.json()
    rows = db_session.execute(
        select(Answer.position, Answer.checked_at.is_not(None), Answer.flagged)
        .where(Answer.exam_id == practice.exam.id)
        .order_by(Answer.position)
    ).all()
    assert [tuple(row) for row in rows] == [
        (0, True, True),
        (1, False, False),
        (2, True, False),
        (3, False, True),
        (4, False, False),
    ]


def test_a_submit_from_a_tab_that_fell_behind_is_refused(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    progress = {"answers": {}, "timerOn": True, "tab": "phone", "seq": 1, "baseRev": 0}
    saved = auth_client.put(
        f"/api/exams/{built.exam.id}/progress", json=progress, headers=tokens.headers(USER)
    )
    assert saved.status_code == 204

    body = {"answers": {}, "msLeft": 0, "reason": "time-up", "tab": "laptop", "baseRev": 0}
    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 409
    assert response.json()["code"] == "progress_stale"
    db_session.refresh(built.exam)
    assert built.exam.status == "in_progress"
    # The tab that saved last can submit.
    body = {"answers": {}, "msLeft": 0, "reason": "submit", "tab": "phone", "baseRev": 0}
    assert submit(auth_client, tokens, built.exam.id, body).status_code == 200


def test_an_abandoned_exam_cannot_be_submitted(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    auth_client.delete(f"/api/exams/{built.exam.id}", headers=tokens.headers(USER))

    response = submit(auth_client, tokens, built.exam.id, {"answers": {}, "reason": "submit"})

    assert response.status_code == 409
    assert response.json()["code"] == "exam_abandoned"
    # Only the discard marked anything: the question open at the time, once.
    seen = db_session.scalars(select(SeenQuestion).where(SeenQuestion.user_id == USER)).all()
    assert [(row.question_id, row.times_seen) for row in seen] == [(built.ids[0], 1)]


def test_someone_elses_or_a_made_up_exam_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    make_user(db_session, clerk_id="user_submitother")
    body = {"answers": {}, "reason": "submit"}

    other = submit(auth_client, tokens, built.exam.id, body, sub="user_submitother")
    garbage = submit(auth_client, tokens, "not-a-uuid", body)

    assert (other.status_code, garbage.status_code) == (404, 404)
    db_session.refresh(built.exam)
    assert built.exam.status == "in_progress"


@pytest.mark.parametrize(
    "body",
    [
        {"answers": {}},
        {"answers": {}, "reason": "late"},
        {"answers": {"q": "F"}, "reason": "submit"},
        {"answers": {}, "msLeft": -1, "reason": "submit"},
        {"answers": {}, "msLeft": "10", "reason": "submit"},
        {"answers": {}, "flags": "q", "reason": "submit"},
        {"answers": {}, "flags": ["q" * 129], "reason": "submit"},
    ],
)
def test_malformed_bodies_are_refused(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam, body: dict
) -> None:
    response = submit(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_submit_needs_a_session(db_client: TestClient, built: PaperExam) -> None:
    response = db_client.post(
        f"/api/exams/{built.exam.id}/submit", json={"answers": {}, "reason": "submit"}
    )

    assert response.status_code == 401
