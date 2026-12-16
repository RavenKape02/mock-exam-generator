"""GET /api/exams/{id}: one exam's record and the previous score."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Topic, User
from oplan_api.services.admin.question_edit import locked_question
from oplan_api.services.regrade import regrade_question
from oplan_api.services.scoring import percent
from oplan_api.services.timeutil import utc_now
from tests.factories import make_exam, make_topic, make_user, seeded_subject
from tests.papers import PaperExam, paper_exam
from tests.results_factory import done_exam, practice_exam
from tests.tokens import TokenFactory

USER = "user_results1"
DAY = datetime(2026, 11, 2, 2, 0, tzinfo=UTC)  # 10:00 in Manila


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def algebra(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session, slug="math"), slug="algebra")


@pytest.fixture
def biology(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session, slug="science"), slug="biology")


def get(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.get(f"/api/exams/{exam_id}", headers=tokens.headers(sub))


@pytest.mark.parametrize(
    ("correct", "total", "expected"),
    [(0, 0, 0), (0, 3, 0), (1, 3, 33), (2, 3, 67), (1, 8, 13), (3, 8, 38), (5, 5, 100)],
)
def test_percent_rounds_halves_up_like_the_web_app(correct: int, total: int, expected: int) -> None:
    assert percent(correct, total) == expected


def test_a_done_exam_comes_with_the_one_before_it(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    oldest = done_exam(db_session, user, DAY, {algebra: (1, 4), biology: (1, 4)})
    middle = done_exam(
        db_session, user, DAY + timedelta(days=1), {algebra: (3, 4), biology: (2, 4)}
    )
    latest = done_exam(
        db_session, user, DAY + timedelta(days=2), {algebra: (4, 4), biology: (4, 4)}
    )

    response = get(auth_client, tokens, middle.id)

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == str(middle.id)
    assert body["status"] == "done"
    assert body["date"] == "2026-11-03"
    assert body["subjects"] == [
        {"slug": "math", "correct": 3, "total": 4},
        {"slug": "science", "correct": 2, "total": 4},
    ]
    assert body["previous"] == {"id": str(oldest.id), "date": "2026-11-02", "percent": 25}
    assert get(auth_client, tokens, oldest.id).json()["previous"] is None
    assert get(auth_client, tokens, latest.id).json()["previous"]["percent"] == 63


def test_previous_matches_level_type_and_subject(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    hs_math = seeded_subject(db_session, level="high_school", slug="math")
    hs_topic = make_topic(db_session, hs_math)
    math_before = done_exam(db_session, user, DAY, {algebra: (1, 2)}, subject=math)
    done_exam(db_session, user, DAY + timedelta(hours=1), {biology: (2, 2)}, subject=science)
    done_exam(db_session, user, DAY + timedelta(hours=2), {algebra: (2, 2), biology: (2, 2)})
    done_exam(
        db_session,
        user,
        DAY + timedelta(hours=3),
        {hs_topic: (2, 2)},
        subject=hs_math,
        level_id=hs_math.level_id,
    )
    math_now = done_exam(
        db_session, user, DAY + timedelta(hours=4), {algebra: (2, 2)}, subject=math
    )

    body = get(auth_client, tokens, math_now.id).json()

    assert body["subject"] == "math"
    assert body["previous"] == {"id": str(math_before.id), "date": "2026-11-02", "percent": 50}


def test_practice_is_never_previous_and_has_no_previous(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    math = seeded_subject(db_session, slug="math")
    mock_before = done_exam(db_session, user, DAY, {algebra: (1, 2)}, subject=math)
    practice = practice_exam(
        db_session, user, DAY + timedelta(hours=1), {algebra: (9, 10)}, subject=math
    )
    mock_now = done_exam(
        db_session, user, DAY + timedelta(hours=2), {algebra: (2, 2)}, subject=math
    )
    later_practice = practice_exam(
        db_session, user, DAY + timedelta(hours=3), {algebra: (1, 10)}, subject=math
    )

    assert get(auth_client, tokens, mock_now.id).json()["previous"]["id"] == str(mock_before.id)
    assert get(auth_client, tokens, practice.id).json()["previous"] is None
    assert get(auth_client, tokens, later_practice.id).json()["previous"] is None


def test_an_exam_in_progress_gets_the_latest_done_one(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    done_exam(db_session, user, DAY, {algebra: (1, 2)})
    latest = done_exam(db_session, user, DAY + timedelta(days=1), {algebra: (2, 2)})
    running = make_exam(db_session, user, progress={"answers": {"q": "A"}}, ms_left=1000)

    body = get(auth_client, tokens, running.id).json()

    assert body["status"] == "in-progress"
    assert body["answered"] == 1
    assert body["msLeft"] == 1000
    assert body["subjects"] == []
    assert body["previous"]["id"] == str(latest.id)


def test_abandoned_foreign_and_made_up_exams_are_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    abandoned = make_exam(db_session, user, status="abandoned", abandoned_at=DAY)
    other = make_user(db_session, clerk_id="user_resultsother")
    theirs = done_exam(db_session, other, DAY, {algebra: (1, 1)})

    codes = [
        get(auth_client, tokens, abandoned.id).status_code,
        get(auth_client, tokens, theirs.id).status_code,
        get(auth_client, tokens, "not-a-uuid").status_code,
    ]

    assert codes == [404, 404, 404]


def submit(client: TestClient, tokens: TokenFactory, exam_id: object, body: dict) -> None:
    response = client.post(f"/api/exams/{exam_id}/submit", json=body, headers=tokens.headers(USER))
    assert response.status_code == 200, response.json()


def five_minute_exam(session: Session, user: User, **fields: object) -> PaperExam:
    """The 2 + 3 minute paper, saved once with all its time left."""
    values: dict[str, object] = {"progress": {"answers": {}, "timerOn": True}, "ms_left": 300_000}
    values.update(fields)
    return paper_exam(session, user, **values)


def timing(body: dict) -> tuple[object, ...]:
    return body["minutes"], body["timed"], body["timedThroughout"], body["msUsed"]


def test_a_timed_exam_reports_the_time_it_used(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = five_minute_exam(db_session, user)
    submit(
        auth_client, tokens, built.exam.id, {"answers": {}, "msLeft": 120_000, "reason": "submit"}
    )

    body = get(auth_client, tokens, built.exam.id).json()

    assert timing(body) == (5, True, True, 180_000)


def test_a_time_up_submit_used_all_the_time(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = five_minute_exam(db_session, user)
    submit(auth_client, tokens, built.exam.id, {"answers": {}, "msLeft": 0, "reason": "time-up"})

    body = get(auth_client, tokens, built.exam.id).json()

    assert timing(body) == (5, True, True, 5 * 60_000)


def test_a_timer_turned_off_reports_no_time_used(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = five_minute_exam(db_session, user)
    submit(auth_client, tokens, built.exam.id, {"answers": {}, "msLeft": None, "reason": "submit"})

    body = get(auth_client, tokens, built.exam.id).json()

    assert timing(body) == (5, True, False, None)


def test_an_untimed_exam_still_says_how_much_time_it_allowed(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = five_minute_exam(db_session, user, timed=False, progress={}, ms_left=None)
    submit(auth_client, tokens, built.exam.id, {"answers": {}, "reason": "submit"})

    body = get(auth_client, tokens, built.exam.id).json()

    assert timing(body) == (5, False, False, None)


def test_an_exam_in_progress_has_used_no_time_yet(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = five_minute_exam(db_session, user, ms_left=200_000)

    body = get(auth_client, tokens, built.exam.id).json()

    assert body["status"] == "in-progress"
    assert body["msLeft"] == 200_000
    assert timing(body) == (5, True, True, None)


def test_a_record_says_when_a_key_was_corrected_after_the_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)
    first, second, *_ = built.ids
    submit(
        auth_client,
        tokens,
        built.exam.id,
        {"answers": {first: "B", second: "A"}, "reason": "submit"},
    )
    assert get(auth_client, tokens, built.exam.id).json()["regraded"] is False
    fixed = built.questions[1]  # answered A, graded wrong against E
    locked_question(db_session, fixed.id)
    fixed.key = "A"
    db_session.flush()
    regrade_question(db_session.connection(), fixed.id, "A", utc_now())
    db_session.expire_all()

    body = get(auth_client, tokens, built.exam.id).json()

    assert body["regraded"] is True
    assert body["subjects"][0] == {"slug": "math", "correct": 2, "total": 2}


def test_an_exam_in_progress_is_never_regraded(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)

    assert get(auth_client, tokens, built.exam.id).json()["regraded"] is False
