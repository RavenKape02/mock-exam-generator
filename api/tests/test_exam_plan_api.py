from fastapi.testclient import TestClient
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from oplan_api.models import ExamTopicResult, Level, Question, Topic
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)
from tests.results_factory import answered_exam
from tests.tokens import TokenFactory

USER = "user_planner1"


def add_bank(session: Session, level: str = "college", per_topic: int = 30) -> dict[str, list]:
    """Two made-up topics with ``per_topic`` questions in every subject of the level."""
    slugs = (
        ["math", "science", "reading", "language"]
        if level == "college"
        else ["science", "math", "english", "abstract"]
    )
    topics: dict[str, list] = {}
    for slug in slugs:
        subject = seeded_subject(session, level, slug)
        topics[slug] = [make_topic(session, subject, sort_order=i) for i in (1, 2)]
        for topic in topics[slug]:
            for _ in range(per_topic):
                make_question(session, topic)
    return topics


def get_plan(client: TestClient, tokens: TokenFactory, **params) -> dict:
    query = {"level": "college", **params}
    response = client.get("/api/exams/plan", params=query, headers=tokens.headers(USER))
    assert response.status_code == 200, response.json()
    return response.json()


def test_plan_for_a_new_user_splits_evenly(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    add_bank(db_session)

    body = get_plan(auth_client, tokens, perSubject=20)

    assert [s["slug"] for s in body["subjects"]] == ["math", "science", "reading", "language"]
    for subject in body["subjects"]:
        assert [t["count"] for t in subject["topics"]] == [10, 10]
        assert all(t["missed"] is None for t in subject["topics"])
        assert subject["total"] == 20
        assert subject["minutes"] == 20
    assert body["total"] == 80
    assert body["minutes"] == 80
    assert body["usage"]["left"] == 1200
    for subject in body["subjects"]:
        assert [t["unseen"] for t in subject["topics"]] == [30, 30]
        assert (subject["unseen"], subject["repeats"], subject["shortBy"]) == (60, 0, 0)
    assert (body["repeats"], body["shortBy"], body["charge"]) == (0, 0, 80)
    assert body["mistakes"] is None


def test_plan_defaults_to_the_users_count_and_a_full_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    add_bank(db_session)
    make_user(db_session, clerk_id=USER, default_count=10)

    body = get_plan(auth_client, tokens)

    assert body["total"] == 40


def test_plan_for_one_subject_leans_on_weak_topics(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session)
    user = make_user(db_session, clerk_id=USER)
    math = seeded_subject(db_session, slug="math")
    exam = make_exam(db_session, user, status="done", submitted_at=utc_now())
    weak, strong = topics["math"]
    for topic, correct in ((weak, 0), (strong, 10)):
        db_session.add(
            ExamTopicResult(
                exam_id=exam.id,
                user_id=USER,
                subject_id=math.id,
                topic_id=topic.id,
                correct=correct,
                total=10,
            )
        )
    db_session.flush()

    body = get_plan(auth_client, tokens, type="subject", subject="math", perSubject=20)

    (subject,) = body["subjects"]
    assert [(t["count"], t["missed"]) for t in subject["topics"]] == [(15, 1.0), (5, 0.0)]


def test_plan_reports_a_short_subject(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    add_bank(db_session, per_topic=4)

    body = get_plan(auth_client, tokens, type="subject", subject="science", perSubject=10)

    assert body["subjects"][0]["total"] == 8
    assert body["minutes"] == 8


def questions_of(session: Session, topic: Topic) -> list[Question]:
    return list(
        session.scalars(select(Question).where(Question.topic_id == topic.id).order_by(Question.id))
    )


def test_plan_counts_unseen_questions_per_subject_and_topic(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session)
    user = make_user(db_session, clerk_id=USER)
    first, second = topics["math"]
    # What submitting one exam with 5 + 3 math questions marks seen.
    seen = questions_of(db_session, first)[:5] + questions_of(db_session, second)[:3]
    mark_seen(db_session, user.clerk_id, [q.id for q in seen], utc_now())

    body = get_plan(auth_client, tokens, perSubject=20)

    math, *others = body["subjects"]
    assert [t["unseen"] for t in math["topics"]] == [25, 27]
    assert math["unseen"] == 52
    assert math["repeats"] == 0
    assert [s["unseen"] for s in others] == [60, 60, 60]


def test_plan_does_not_count_a_dependent_whose_parent_cannot_be_served_as_unseen(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session, per_topic=10)
    first, second = topics["math"]
    make_user(db_session, clerk_id=USER)
    # A taken-out parent and its dependent, and a served parent whose dependent
    # sits in the other topic: that pair is built, and counted, under the parent's.
    gone = make_question(db_session, first, status="removed", removed_at=utc_now())
    make_question(db_session, first, depends_on=gone.id)
    parent = questions_of(db_session, first)[0]
    make_question(db_session, second, depends_on=parent.id)

    body = get_plan(auth_client, tokens, type="subject", subject="math", perSubject=10)

    (math,) = body["subjects"]
    assert [t["unseen"] for t in math["topics"]] == [11, 10]
    assert math["unseen"] == 21


def test_plan_reports_repeats_once_the_unseen_run_out(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session, per_topic=10)
    user = make_user(db_session, clerk_id=USER)
    first, second = topics["math"]
    seen = questions_of(db_session, first)[:8] + questions_of(db_session, second)[:7]
    mark_seen(db_session, user.clerk_id, [q.id for q in seen], utc_now())

    body = get_plan(auth_client, tokens, type="subject", subject="math", perSubject=10)

    (math,) = body["subjects"]
    assert math["unseen"] == 5
    assert (math["total"], math["repeats"], math["shortBy"]) == (10, 5, 0)
    assert (body["repeats"], body["shortBy"], body["charge"]) == (5, 0, 10)


def test_plan_reports_the_shortfall_and_charges_what_is_built(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    add_bank(db_session, per_topic=4)

    one = get_plan(auth_client, tokens, type="subject", subject="science", perSubject=10)
    full = get_plan(auth_client, tokens, perSubject=10)

    (science,) = one["subjects"]
    assert (science["total"], science["shortBy"], science["repeats"]) == (8, 2, 0)
    assert (one["shortBy"], one["repeats"], one["charge"]) == (2, 0, 8)
    assert [s["shortBy"] for s in full["subjects"]] == [2, 2, 2, 2]
    assert (full["total"], full["shortBy"], full["charge"]) == (32, 8, 32)


def test_plan_does_not_count_questions_of_the_in_progress_exam_as_unseen(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session, per_topic=10)
    user = make_user(db_session, clerk_id=USER)
    math = seeded_subject(db_session, slug="math")
    first, _ = topics["math"]
    exam = make_exam(db_session, user)
    add_section(db_session, exam, math)
    for position, question in enumerate(questions_of(db_session, first)[:4]):
        add_item(db_session, exam, question, position)

    body = get_plan(auth_client, tokens, type="subject", subject="math", perSubject=10)

    (subject,) = body["subjects"]
    assert [t["unseen"] for t in subject["topics"]] == [6, 10]
    assert subject["unseen"] == 16
    # The held questions are neither unseen nor picked as repeats.
    assert (subject["total"], subject["repeats"]) == (10, 0)


MISTAKES = {"mode": "practice", "source": "mistakes"}


def test_plan_for_mistakes_counts_them_and_charges_nothing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session, per_topic=10)
    user = make_user(db_session, clerk_id=USER)
    first, second = topics["math"]
    wrong = questions_of(db_session, first)[:8] + questions_of(db_session, second)[:4]
    right = questions_of(db_session, second)[4:6]
    answered_exam(
        db_session, user, utc_now(), [(q, "A") for q in wrong] + [(q, "B") for q in right]
    )
    # What that submit marked seen: every one is a repeat, yet none reads as one.
    mark_seen(db_session, user.clerk_id, [q.id for q in wrong + right], utc_now())

    body = get_plan(auth_client, tokens, **MISTAKES, perSubject=10)

    assert (body["total"], body["mistakes"], body["charge"]) == (10, 12, 0)
    assert (body["repeats"], body["shortBy"]) == (0, 0)
    math, *others = body["subjects"]
    assert sum(t["count"] for t in math["topics"]) == 10
    assert (math["unseen"], math["repeats"], math["shortBy"]) == (6, 0, 0)
    assert [(s["total"], s["shortBy"]) for s in others] == [(0, 0)] * 3

    small = get_plan(auth_client, tokens, **MISTAKES, perSubject=30)
    assert (small["total"], small["mistakes"], small["shortBy"]) == (12, 12, 0)


def test_plan_for_one_exams_mistakes_needs_the_users_own_done_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session, per_topic=5)
    user = make_user(db_session, clerk_id=USER)
    [first, *_] = questions_of(db_session, topics["math"][0])
    done = answered_exam(db_session, user, utc_now(), [(first, None)])
    running = make_exam(db_session, user)

    body = get_plan(auth_client, tokens, **MISTAKES, fromExam=str(done.id), perSubject=10)
    response = auth_client.get(
        "/api/exams/plan",
        params={"level": "college", **MISTAKES, "fromExam": str(running.id), "perSubject": 10},
        headers=tokens.headers(USER),
    )

    assert (body["total"], body["mistakes"]) == (1, 1)
    assert [s["slug"] for s in body["subjects"]] == ["math"]
    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_plan_rejects_bad_requests(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    headers = tokens.headers(USER)

    def status(**params) -> tuple[int, str]:
        response = auth_client.get("/api/exams/plan", params=params, headers=headers)
        return response.status_code, response.json()["code"]

    assert status(level="college", perSubject=15) == (422, "validation")
    assert status(level="college", type="subject") == (422, "validation")
    assert status(level="college", subject="math") == (422, "validation")
    assert status(level="college", type="subject", subject="abstract") == (422, "validation")
    assert status(level="middle_school") == (422, "validation")

    db_session.execute(update(Level).where(Level.slug == "high_school").values(is_open=False))
    assert status(level="high_school") == (422, "level_closed")


def test_plan_needs_a_token(auth_client: TestClient) -> None:
    assert auth_client.get("/api/exams/plan", params={"level": "college"}).status_code == 401
