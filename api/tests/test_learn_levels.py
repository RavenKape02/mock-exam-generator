"""Topic levels: New, Learning, Good and Mastered, from the last 10 answers in a topic."""

from __future__ import annotations

import uuid
from collections.abc import Sequence
from datetime import datetime, timedelta

import pytest
from sqlalchemy import delete
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Question, Topic, User
from oplan_api.services.learn.levels import TopicState, state_of, topic_states
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import TZ, make_answer, make_lesson_answer, make_set
from tests.results_factory import answered_exam

NOON = datetime(2026, 12, 1, 12, 0, tzinfo=TZ)
DAY = timedelta(days=1)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="algebra")


@pytest.fixture
def bank(db_session: Session, topic: Topic) -> list[Question]:
    return [make_question(db_session, topic) for _ in range(12)]


def level_of(session: Session, user: User, topic: Topic) -> TopicState:
    """The topic's level; one without answers is not in the result, and is New."""
    states = topic_states(session, user.clerk_id, seeded_subject(session).level_id, TZ)
    return states.get(topic.id, TopicState(answered=0, correct=0, days=0))


def marks(bank: Sequence[Question], right: int) -> list[tuple[Question, str | None]]:
    """Every question answered, the first ``right`` of them right."""
    return [(question, "B" if n < right else "A") for n, question in enumerate(bank)]


@pytest.mark.parametrize(
    ("answered", "correct", "days", "state"),
    [
        (0, 0, 0, "new"),
        (4, 4, 2, "new"),
        (5, 3, 1, "learning"),
        (10, 7, 1, "good"),
        (6, 4, 1, "learning"),
        (10, 9, 2, "mastered"),
        (10, 10, 1, "good"),
        (9, 9, 3, "good"),
        (10, 8, 2, "good"),
    ],
)
def test_the_state_of_a_topic(answered: int, correct: int, days: int, state: str) -> None:
    assert state_of(answered, correct, days) == state


def test_a_topic_without_answers_is_not_listed(db_session, user, topic) -> None:
    assert topic_states(db_session, user.clerk_id, seeded_subject(db_session).level_id, TZ) == {}


def test_exams_practice_quick_5_and_review_all_count(db_session, user, topic, bank) -> None:
    answered_exam(db_session, user, NOON, marks(bank[:2], 1))
    answered_exam(
        db_session,
        user,
        NOON + DAY,
        marks(bank[2:4], 2),
        mode="practice",
        source="fresh",
        type="subject",
        subject_id=topic.subject_id,
        timed=False,
    )
    quick = make_set(db_session, user, topic, bank[4:5])
    make_answer(
        db_session, user, bank[4], kind="quick5", set_id=quick.id, answered_at=NOON + 2 * DAY
    )
    make_answer(db_session, user, bank[5], "C", answered_at=NOON + 3 * DAY)

    level = level_of(db_session, user, topic)

    assert (level.answered, level.correct, level.days) == (6, 4, 4)
    assert level.state == "learning"


def test_blanks_open_practice_and_discarded_exams_never_count(
    db_session, user, topic, bank
) -> None:
    answered_exam(db_session, user, NOON, [(bank[0], "B"), (bank[1], None)])
    answered_exam(
        db_session, user, NOON, marks(bank[2:4], 2), status="abandoned", abandoned_at=NOON
    )
    # A practice Check saves graded rows before the submit.
    answered_exam(
        db_session,
        user,
        NOON,
        marks(bank[4:7], 3),
        status="in_progress",
        mode="practice",
        source="fresh",
        type="subject",
        subject_id=topic.subject_id,
        timed=False,
    )

    level = level_of(db_session, user, topic)

    assert (level.answered, level.correct) == (1, 1)


def test_lesson_steps_never_count(db_session, user, topic, bank) -> None:
    for n in range(12):
        make_lesson_answer(db_session, user, topic, step_id=f"s{n}")
    make_answer(db_session, user, bank[0])

    level = level_of(db_session, user, topic)

    assert (level.answered, level.correct) == (1, 1)


def test_the_eleventh_newest_answer_is_ignored(db_session, user, topic, bank) -> None:
    for n, question in enumerate(bank[:11]):
        make_answer(db_session, user, question, "A" if n == 0 else "B", answered_at=NOON + n * DAY)

    level = level_of(db_session, user, topic)

    # The one wrong answer is the oldest, but its day still counts.
    assert (level.answered, level.correct, level.days) == (10, 10, 11)


def test_days_are_manila_days(db_session, user, topic, bank) -> None:
    midnight = NOON.replace(hour=0)
    make_answer(db_session, user, bank[0], answered_at=midnight - timedelta(minutes=1))
    make_answer(db_session, user, bank[1], answered_at=midnight + timedelta(minutes=1))
    make_answer(db_session, user, bank[2], answered_at=midnight + timedelta(hours=23))

    assert level_of(db_session, user, topic).days == 2


def test_a_perfect_mock_keeps_mastered(db_session, user, topic, bank) -> None:
    for n, question in enumerate(bank[:10]):
        make_answer(db_session, user, question, answered_at=NOON + (n % 2) * DAY)
    assert level_of(db_session, user, topic).state == "mastered"

    # The mock alone fills the window, all on one day.
    answered_exam(db_session, user, NOON + 5 * DAY, marks(bank, 12))

    assert level_of(db_session, user, topic).state == "mastered"


def test_two_perfect_mocks_on_two_days_are_mastered(db_session, user, topic, bank) -> None:
    answered_exam(db_session, user, NOON, marks(bank, 12))
    assert level_of(db_session, user, topic).state == "good"

    answered_exam(db_session, user, NOON + DAY, marks(bank, 12))

    assert level_of(db_session, user, topic).state == "mastered"


def test_answers_at_one_time_always_give_the_same_window(db_session, user, topic, bank) -> None:
    # Positions 11 down to 2 are the window, so one of the two wrong answers is in it.
    given = [(question, "A" if n in (0, 5) else "B") for n, question in enumerate(bank)]
    exam = answered_exam(db_session, user, NOON, given)
    assert level_of(db_session, user, topic).correct == 9

    for order in (range(11, -1, -1), (5, 0, 11, 3, 8, 1, 10, 2, 7, 4, 9, 6)):
        db_session.execute(delete(Answer).where(Answer.exam_id == exam.id))
        for position in order:
            question, chosen = given[position]
            db_session.add(
                Answer(
                    exam_id=exam.id,
                    position=position,
                    question_id=question.id,
                    chosen=chosen,
                    key=question.key,
                    is_correct=chosen == question.key,
                )
            )
            db_session.flush()

        assert level_of(db_session, user, topic).correct == 9


def test_equal_times_put_the_exam_first_then_the_higher_id(db_session, user, topic, bank) -> None:
    """The same order as a key fix, which must agree on what a student's latest answer is."""
    answered_exam(db_session, user, NOON, marks(bank[:9], 9))
    low, high = uuid.UUID(int=1), uuid.UUID(int=2)
    make_answer(db_session, user, bank[10], "B", id=high, answered_at=NOON)
    make_answer(db_session, user, bank[9], "A", id=low, answered_at=NOON)

    level = level_of(db_session, user, topic)

    assert (level.answered, level.correct) == (10, 10)


def test_an_exam_counts_for_the_topic_it_was_built_with(db_session, user, topic, bank) -> None:
    answered_exam(db_session, user, NOON, marks(bank[:1], 1))
    moved = make_topic(db_session, seeded_subject(db_session), slug="geometry")
    bank[0].topic_id = moved.id
    db_session.flush()

    assert level_of(db_session, user, topic).answered == 1
    assert level_of(db_session, user, moved).answered == 0


def test_other_levels_and_students_stay_out(db_session, user, topic, bank) -> None:
    high_school = seeded_subject(db_session, "high_school")
    theirs = make_question(db_session, make_topic(db_session, high_school, slug="algebra"))
    answered_exam(db_session, user, NOON, [(theirs, "B")], level_id=high_school.level_id)
    make_answer(db_session, user, theirs)
    make_answer(db_session, make_user(db_session), bank[0])
    make_answer(db_session, user, bank[1])

    college = topic_states(db_session, user.clerk_id, seeded_subject(db_session).level_id, TZ)
    other = topic_states(db_session, user.clerk_id, high_school.level_id, TZ)

    assert {topic_id: state.answered for topic_id, state in college.items()} == {topic.id: 1}
    assert {topic_id: state.answered for topic_id, state in other.items()} == {theirs.topic_id: 2}
