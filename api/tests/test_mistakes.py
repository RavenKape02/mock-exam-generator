"""Retrying mistakes: which answers count as mistakes, and the practice set built from them."""

from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy.orm import Session

from oplan_api.models import Question, Subject, Topic, User
from oplan_api.services.builder import lay_out
from oplan_api.services.exam_plan import build_for
from oplan_api.services.mistakes import mistake_count, mistake_ids
from oplan_api.services.scope import ExamSpec, resolve_from_exam, resolve_scope
from oplan_api.services.timeutil import utc_now
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.results_factory import answered_exam

DAY = datetime(2026, 11, 2, 2, 0, tzinfo=UTC)
WRONG, RIGHT = "A", "B"  # make_question's key is B


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id="user_mistakes1")


@pytest.fixture
def math(db_session: Session) -> Subject:
    return seeded_subject(db_session, slug="math")


@pytest.fixture
def topic(db_session: Session, math: Subject) -> Topic:
    return make_topic(db_session, math, slug="algebra", name="Algebra")


def questions(session: Session, topic: Topic, n: int, **fields) -> list[Question]:
    return [make_question(session, topic, **fields) for _ in range(n)]


def ids(*qs: Question) -> set[str]:
    return {q.id for q in qs}


def mistakes_spec(session: Session, n: int = 10, *, subject: str | None = None) -> ExamSpec:
    exam_type = "subject" if subject else "full"
    scope = resolve_scope(session, "college", exam_type, subject)
    return ExamSpec(scope, n, False, mode="practice", source="mistakes")


def test_this_exams_mistakes_are_its_wrong_and_blank_answers(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    right, wrong, blank, elsewhere = questions(db_session, topic, 4)
    exam = answered_exam(db_session, user, DAY, [(right, RIGHT), (wrong, WRONG), (blank, None)])
    answered_exam(db_session, user, DAY + timedelta(days=1), [(elsewhere, WRONG)])

    found = mistake_ids(db_session, user.clerk_id, math.level_id, [math.id], exam.id)

    assert found == ids(wrong, blank)


def test_the_latest_done_answer_decides(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    fixed, slipped, checked_right, only_checked = questions(db_session, topic, 4)
    answered_exam(
        db_session,
        user,
        DAY,
        [(fixed, WRONG), (slipped, RIGHT), (checked_right, None)],
    )
    # A done practice counts like a mock.
    answered_exam(
        db_session,
        user,
        DAY + timedelta(days=1),
        [(fixed, RIGHT), (slipped, WRONG)],
        type="subject",
        subject_id=math.id,
        mode="practice",
        source="fresh",
        timed=False,
    )
    # Rows Check wrote in a practice still in progress do not count yet.
    answered_exam(
        db_session,
        user,
        DAY + timedelta(days=2),
        [(checked_right, RIGHT), (only_checked, WRONG)],
        status="in_progress",
        type="subject",
        subject_id=math.id,
        mode="practice",
        source="fresh",
        timed=False,
    )

    found = mistake_ids(db_session, user.clerk_id, math.level_id, [math.id])

    assert found == ids(slipped, checked_right)


def test_other_users_levels_and_subjects_are_never_read(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    mine, theirs = questions(db_session, topic, 2)
    science = seeded_subject(db_session, slug="science")
    other_subject = questions(db_session, make_topic(db_session, science), 1)[0]
    hs_math = seeded_subject(db_session, "high_school", "math")
    other_level = questions(db_session, make_topic(db_session, hs_math), 1)[0]
    someone = make_user(db_session, clerk_id="user_mistakes2")
    answered_exam(db_session, user, DAY, [(mine, WRONG), (other_subject, WRONG)])
    answered_exam(db_session, someone, DAY, [(theirs, WRONG)])
    answered_exam(db_session, user, DAY, [(other_level, WRONG)], level_id=hs_math.level_id)

    assert mistake_ids(db_session, user.clerk_id, math.level_id, [math.id]) == ids(mine)
    assert mistake_ids(db_session, user.clerk_id, math.level_id, [math.id, science.id]) == ids(
        mine, other_subject
    )


def test_a_question_taken_out_of_the_bank_is_not_offered(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    kept, retired = questions(db_session, topic, 2)
    answered_exam(db_session, user, DAY, [(kept, WRONG), (retired, WRONG)])
    retired.status = "removed"
    retired.removed_at = utc_now()
    db_session.flush()

    [build] = build_for(db_session, user.clerk_id, mistakes_spec(db_session, subject="math"), 7)

    assert {q.id for q in build.questions} == ids(kept)
    assert build.mistakes == 1
    assert mistake_count(db_session, user.clerk_id, math.level_id) == 1


def test_a_depends_on_partner_comes_along(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    parent = make_question(db_session, topic, sort_key=1)
    child = make_question(db_session, topic, depends_on=parent.id, sort_key=2)
    answered_exam(db_session, user, DAY, [(parent, RIGHT), (child, WRONG)])

    [build] = build_for(db_session, user.clerk_id, mistakes_spec(db_session, subject="math"), 7)

    assert [q.id for q in build.questions] == [parent.id, child.id]
    assert (build.mistakes, build.count, build.charged) == (1, 2, {topic.id: 2})


def test_the_set_is_capped_at_the_count_and_never_reads_as_short_or_repeated(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    science = seeded_subject(db_session, slug="science")
    biology = make_topic(db_session, science)
    missed = questions(db_session, topic, 9) + questions(db_session, biology, 6)
    answered_exam(db_session, user, DAY, [(q, WRONG) for q in missed])

    builds = build_for(db_session, user.clerk_id, mistakes_spec(db_session), 7)

    assert [b.pool.subject.slug for b in builds] == ["math", "science", "reading", "language"]
    picked = {q.id for b in builds for q in b.questions}
    assert len(picked) == 10 and picked <= ids(*missed)
    assert [b.mistakes for b in builds] == [9, 6, 0, 0]
    assert all(b.short_by == 0 and b.repeats == set() for b in builds)
    assert all(t.count == 0 for b in builds for t in b.targets)
    assert not any(item.is_repeat for item in lay_out(builds))


def test_the_same_seed_builds_the_same_set(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    missed = questions(db_session, topic, 20)
    answered_exam(db_session, user, DAY, [(q, WRONG) for q in missed])
    spec = mistakes_spec(db_session, subject="math")

    first = [q.id for b in build_for(db_session, user.clerk_id, spec, 7) for q in b.questions]
    again = [q.id for b in build_for(db_session, user.clerk_id, spec, 7) for q in b.questions]

    assert first == again and len(first) == 10


def test_a_source_exam_keeps_the_set_to_its_own_subjects(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    science = seeded_subject(db_session, slug="science")
    from_math, later = questions(db_session, topic, 2)
    [from_science] = questions(db_session, make_topic(db_session, science), 1)
    source = answered_exam(db_session, user, DAY, [(from_math, WRONG), (from_science, None)])
    answered_exam(db_session, user, DAY + timedelta(days=1), [(later, WRONG)])
    scope, exam = resolve_from_exam(
        db_session, user.clerk_id, source.id, resolve_scope(db_session, "college", "full", None)
    )
    spec = ExamSpec(scope, 10, False, mode="practice", source="mistakes", from_exam=exam)

    builds = build_for(db_session, user.clerk_id, spec, 7)

    assert [b.pool.subject.slug for b in builds] == ["math", "science"]
    assert {q.id for b in builds for q in b.questions} == ids(from_math, from_science)


def test_no_mistakes_counts_zero(
    db_session: Session, user: User, math: Subject, topic: Topic
) -> None:
    [right] = questions(db_session, topic, 1)
    answered_exam(db_session, user, DAY, [(right, RIGHT)])

    assert mistake_count(db_session, user.clerk_id, math.level_id) == 0
    [build] = build_for(db_session, user.clerk_id, mistakes_spec(db_session, subject="math"), 7)
    assert (build.count, build.mistakes) == (0, 0)
