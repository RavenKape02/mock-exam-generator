from sqlalchemy.orm import Session

from oplan_api.models import SeenQuestion
from oplan_api.services.pool import in_progress_question_ids, load_pools
from oplan_api.services.timeutil import utc_now
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_figure,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)


def test_pool_lists_servable_questions_and_their_topics(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    later = make_topic(db_session, math, sort_order=2)
    first = make_topic(db_session, math, sort_order=1)
    unused = make_topic(db_session, math, sort_order=3)
    inactive = make_topic(db_session, math, sort_order=4, is_active=False)
    a = make_question(db_session, first)
    b = make_question(db_session, later, depends_on=a.id, sort_key=5)
    make_question(db_session, unused, status="inactive")
    make_question(db_session, inactive)

    (pool,) = load_pools(db_session, user.clerk_id, [math])

    assert pool.subject.id == math.id
    assert [t.id for t in pool.topics] == [first.id, later.id]
    assert [s.topic_id for s in pool.slots] == [first.id, later.id]
    by_id = {q.id: q for q in pool.questions}
    assert set(by_id) == {a.id, b.id}
    assert by_id[b.id].depends_on == a.id
    assert by_id[b.id].sort_key == 5
    assert by_id[a.id].last_seen_at is None
    assert by_id[a.id].blocked is False


def test_figure_questions_need_an_uploaded_figure(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    topic = make_topic(db_session, math)
    shown = make_question(db_session, topic, figure_id=make_figure(db_session, math).id)
    make_question(db_session, topic, figure_id=make_figure(db_session, math, uploaded=False).id)

    (pool,) = load_pools(db_session, user.clerk_id, [math])

    assert [q.id for q in pool.questions] == [shown.id]


def test_pool_knows_what_the_user_saw_and_what_is_in_progress(db_session: Session) -> None:
    user = make_user(db_session)
    other = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    topic = make_topic(db_session, math)
    seen = make_question(db_session, topic)
    held = make_question(db_session, topic)
    seen_by_other = make_question(db_session, topic)
    moment = utc_now()
    db_session.add_all(
        [
            SeenQuestion(
                user_id=user.clerk_id,
                question_id=seen.id,
                first_seen_at=moment,
                last_seen_at=moment,
            ),
            SeenQuestion(
                user_id=other.clerk_id,
                question_id=seen_by_other.id,
                first_seen_at=moment,
                last_seen_at=moment,
            ),
        ]
    )
    exam = make_exam(db_session, user)
    add_section(db_session, exam, math)
    add_item(db_session, exam, held, 0)
    other_exam = make_exam(db_session, other)
    add_section(db_session, other_exam, math)
    add_item(db_session, other_exam, seen_by_other, 0)

    (pool,) = load_pools(db_session, user.clerk_id, [math])

    by_id = {q.id: q for q in pool.questions}
    assert by_id[seen.id].last_seen_at == moment
    assert by_id[held.id].blocked is True
    assert by_id[seen_by_other.id].last_seen_at is None
    assert by_id[seen_by_other.id].blocked is False


def test_pool_blocked_set_matches_in_progress_items(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    math_topic = make_topic(db_session, math)
    science_topic = make_topic(db_session, science)
    held_math = make_question(db_session, math_topic)
    held_science = make_question(db_session, science_topic)
    done_before = make_question(db_session, math_topic)
    free = make_question(db_session, science_topic)
    finished = make_exam(db_session, user, status="done", submitted_at=utc_now())
    add_section(db_session, finished, math)
    add_item(db_session, finished, done_before, 0)
    exam = make_exam(db_session, user)
    add_section(db_session, exam, math)
    add_section(db_session, exam, science, position=1)
    add_item(db_session, exam, held_math, 0)
    add_item(db_session, exam, held_science, 1, section_position=1)

    assert in_progress_question_ids(db_session, user.clerk_id) == {held_math.id, held_science.id}
    pools = load_pools(db_session, user.clerk_id, [math, science])

    blocked = {q.id for pool in pools for q in pool.questions if q.blocked}
    assert blocked == {held_math.id, held_science.id}
    assert {q.id for pool in pools for q in pool.questions} >= {done_before.id, free.id}


def test_pools_follow_the_subjects_order(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")

    pools = load_pools(db_session, user.clerk_id, [science, math])

    assert [p.subject.slug for p in pools] == ["science", "math"]
    assert load_pools(db_session, user.clerk_id, []) == []
