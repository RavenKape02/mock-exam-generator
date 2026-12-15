"""GET /api/exams: the user's exams as ``ExamRecord``s, newest first, in pages."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, ExamSubjectScore, ExamTopicResult, User
from oplan_api.services.exam_list import decode_cursor, encode_cursor
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)
from tests.tokens import TokenFactory

USER = "user_lister1"
# 23:30 in UTC is 07:30 the next day in Manila.
LATE_UTC = datetime(2026, 12, 4, 23, 30, tzinfo=UTC)


def get_exams(client: TestClient, tokens: TokenFactory, **params: object) -> dict:
    response = client.get("/api/exams", params=params, headers=tokens.headers(USER))
    assert response.status_code == 200, response.json()
    return response.json()


def done_exam(session: Session, user: User, created_at: datetime, **fields: object) -> Exam:
    return make_exam(
        session,
        user,
        status="done",
        created_at=created_at,
        submitted_at=created_at + timedelta(minutes=30),
        **fields,
    )


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


def test_records_come_newest_first_without_abandoned_or_other_users_exams(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    topic = make_topic(db_session, math, slug="algebra")
    graded = done_exam(db_session, user, LATE_UTC - timedelta(days=1))
    db_session.add_all(
        [
            ExamSubjectScore(exam_id=graded.id, subject_id=science.id, correct=4, total=10),
            ExamSubjectScore(exam_id=graded.id, subject_id=math.id, correct=7, total=10),
            ExamTopicResult(
                exam_id=graded.id,
                user_id=USER,
                subject_id=math.id,
                topic_id=topic.id,
                correct=7,
                total=10,
            ),
        ]
    )
    make_exam(
        db_session,
        user,
        status="abandoned",
        abandoned_at=LATE_UTC,
        created_at=LATE_UTC - timedelta(hours=1),
    )
    running = make_exam(
        db_session,
        user,
        type="subject",
        subject_id=math.id,
        question_count=10,
        created_at=LATE_UTC,
        ms_left=90_000,
        progress={"answers": {"q1": "A", "q2": "C"}, "timerOn": True},
    )
    done_exam(db_session, make_user(db_session), LATE_UTC)
    db_session.flush()

    items = get_exams(auth_client, tokens)["items"]

    assert [i["id"] for i in items] == [str(running.id), str(graded.id)]
    current, past = items
    assert current["status"] == "in-progress"
    assert (current["type"], current["subject"], current["level"]) == ("subject", "math", "college")
    assert (current["answered"], current["msLeft"]) == (2, 90_000)
    assert current["date"] == "2026-12-05"  # the Manila day, not the UTC one
    assert current["subjects"] == [] and current["topics"] == []
    assert past["status"] == "done"
    assert "subject" not in past and "msLeft" not in past
    assert past["answered"] == 0  # no graded answers in this made-up exam
    assert past["subjects"] == [
        {"slug": "math", "correct": 7, "total": 10},
        {"slug": "science", "correct": 4, "total": 10},
    ]
    assert past["topics"] == [{"subject": "math", "topic": "algebra", "correct": 7, "total": 10}]
    assert past["submittedAt"] is not None and current["submittedAt"] is None


def test_a_done_exam_counts_its_graded_answers_but_not_its_blanks(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    math = seeded_subject(db_session, slug="math")
    topic = make_topic(db_session, math)
    questions = [make_question(db_session, topic) for _ in range(3)]
    exam = done_exam(db_session, user, LATE_UTC, question_count=3)
    add_section(db_session, exam, math)
    for position, (question, chosen) in enumerate(zip(questions, ["A", None, "C"], strict=True)):
        add_item(db_session, exam, question, position)
        db_session.add(
            Answer(
                exam_id=exam.id,
                position=position,
                question_id=question.id,
                chosen=chosen,
                key="A",
                is_correct=chosen == "A",
            )
        )
    db_session.flush()

    (record,) = get_exams(auth_client, tokens)["items"]

    assert (record["status"], record["questionCount"], record["answered"]) == ("done", 3, 2)


def test_an_exam_with_the_timer_off_has_no_time_left(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    make_exam(db_session, user, ms_left=60_000, progress={"timerOn": False})

    (record,) = get_exams(auth_client, tokens)["items"]

    assert record["msLeft"] is None
    assert record["answered"] == 0


def test_records_carry_time_allowed_time_used_and_whether_the_limit_held(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    held = done_exam(db_session, user, LATE_UTC - timedelta(days=1), ms_left=300_000)
    switched_off = done_exam(
        db_session, user, LATE_UTC - timedelta(days=2), ms_left=None, timer_interrupted=True
    )
    untimed = done_exam(db_session, user, LATE_UTC - timedelta(days=3), timed=False)
    running = make_exam(db_session, user, created_at=LATE_UTC, ms_left=90_000)
    for exam in (held, switched_off, untimed, running):
        add_section(db_session, exam, math)  # 10 minutes each
        add_section(db_session, exam, science, position=1)

    items = get_exams(auth_client, tokens)["items"]

    timing = [(i["minutes"], i["timed"], i["timedThroughout"], i["msUsed"]) for i in items]
    assert timing == [
        (20, True, True, None),  # in progress: nothing used yet
        (20, True, True, 900_000),  # 20 minutes allowed, 5 left
        (20, True, False, None),  # the timer was turned off part-way
        (20, False, False, None),
    ]


def test_an_exam_without_sections_allows_no_minutes(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    done_exam(db_session, user, LATE_UTC, ms_left=0)

    (record,) = get_exams(auth_client, tokens)["items"]

    assert (record["minutes"], record["msUsed"]) == (0, 0)


def test_filters_narrow_the_list(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    math = seeded_subject(db_session, slug="math")
    hs_level = seeded_subject(db_session, "high_school", "science").level_id
    full = done_exam(db_session, user, LATE_UTC)
    one_subject = done_exam(
        db_session, user, LATE_UTC - timedelta(days=1), type="subject", subject_id=math.id
    )
    high_school = done_exam(db_session, user, LATE_UTC - timedelta(days=2), level_id=hs_level)
    running = make_exam(db_session, user, created_at=LATE_UTC - timedelta(days=3))

    def ids(**params: object) -> list[str]:
        return [i["id"] for i in get_exams(auth_client, tokens, **params)["items"]]

    assert ids(status="in-progress") == [str(running.id)]
    assert ids(status="done", type="subject") == [str(one_subject.id)]
    assert ids(level="high_school") == [str(high_school.id)]
    assert ids(status="done", level="college", type="full") == [str(full.id)]


def test_the_mode_filter_splits_mocks_from_practice(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    math = seeded_subject(db_session, slug="math")
    mock = done_exam(db_session, user, LATE_UTC)
    practice = done_exam(
        db_session,
        user,
        LATE_UTC - timedelta(days=1),
        type="subject",
        subject_id=math.id,
        mode="practice",
        source="fresh",
        timed=False,
    )

    def ids(**params: object) -> list[str]:
        return [i["id"] for i in get_exams(auth_client, tokens, **params)["items"]]

    assert ids() == [str(mock.id), str(practice.id)]
    assert ids(mode="mock") == [str(mock.id)]
    assert ids(mode="practice") == [str(practice.id)]
    assert ids(mode="practice", type="full") == []


def test_pages_follow_the_cursor_even_when_start_times_tie(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    exams = [done_exam(db_session, user, LATE_UTC) for _ in range(3)]
    exams += [done_exam(db_session, user, LATE_UTC - timedelta(days=1)) for _ in range(2)]
    expected = [str(e.id) for e in sorted(exams, key=lambda e: (e.created_at, e.id), reverse=True)]

    seen: list[str] = []
    cursor = None
    pages = 0
    while True:
        params: dict[str, object] = {"limit": 2}
        if cursor:
            params["cursor"] = cursor
        body = get_exams(auth_client, tokens, **params)
        seen += [i["id"] for i in body["items"]]
        pages += 1
        cursor = body["nextCursor"]
        if cursor is None:
            break

    assert seen == expected
    assert pages == 3


def test_a_full_last_page_has_no_next_cursor(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    done_exam(db_session, user, LATE_UTC)
    done_exam(db_session, user, LATE_UTC - timedelta(days=1))

    body = get_exams(auth_client, tokens, limit=2)

    assert len(body["items"]) == 2
    assert body["nextCursor"] is None


def test_a_cursor_round_trips(db_session: Session, user: User) -> None:
    exam = done_exam(db_session, user, LATE_UTC)

    cursor = decode_cursor(encode_cursor(exam))

    assert (cursor.created_at, cursor.exam_id) == (exam.created_at, exam.id)


@pytest.mark.parametrize(
    "params",
    [
        {"cursor": "not-a-cursor"},
        {"cursor": "MjAyNi0xMi0wNFQyMzozMDowMHxub3BlbA"},  # "2026-12-04T23:30:00|nope" (no zone)
        {"limit": 0},
        {"limit": 101},
        {"status": "abandoned"},
        {"type": "mixed"},
        {"level": "upcat"},
        {"mode": "drill"},
    ],
)
def test_bad_queries_are_422(
    auth_client: TestClient, tokens: TokenFactory, params: dict[str, object]
) -> None:
    response = auth_client.get("/api/exams", params=params, headers=tokens.headers(USER))

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_the_list_needs_a_session(auth_client: TestClient) -> None:
    assert auth_client.get("/api/exams").status_code == 401
