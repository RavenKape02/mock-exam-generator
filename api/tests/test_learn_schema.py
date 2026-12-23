"""The Learn tables refuse rows that make no sense, and go with their user."""

import uuid

import pytest
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import LearnAnswer, LearnFinish, QuickSet, ReviewItem, User
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import (
    make_answer,
    make_finish,
    make_lesson_answer,
    make_review,
    make_set,
    today,
)

LESSON = "college/math/algebra/1-like-terms"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session)


@pytest.fixture
def topic(db_session: Session):
    return make_topic(db_session, seeded_subject(db_session))


@pytest.fixture
def question(db_session: Session, topic):
    return make_question(db_session, topic)


@pytest.mark.parametrize(
    ("fields", "constraint"),
    [
        ({"stage": 4}, "review_items_stage_check"),
        ({"stage": 3, "due_on": today()}, "review_items_due_on_check"),  # done, but still due today
    ],
)
def test_a_bad_review_item_is_refused(db_session, user, question, fields, constraint) -> None:
    with pytest.raises(IntegrityError, match=constraint):
        make_review(db_session, user, question, **fields)


@pytest.mark.parametrize("count", [0, 6])
def test_a_set_has_one_to_five_questions(db_session, user, topic, question, count) -> None:
    with pytest.raises(IntegrityError, match="quick_sets_question_ids_check"):
        make_set(db_session, user, topic, [question] * count)


@pytest.mark.parametrize(
    ("fields", "constraint"),
    [
        ({"kind": "exam"}, "learn_answers_kind_check"),
        ({"chosen": "F"}, "learn_answers_chosen_check"),
        ({"lesson_id": LESSON}, "learn_answers_shape_check"),
        ({"kind": "quick5"}, "learn_answers_shape_check"),  # no set
    ],
)
def test_a_bad_answer_is_refused(db_session, user, question, fields, constraint) -> None:
    with pytest.raises(IntegrityError, match=constraint):
        make_answer(db_session, user, question, **fields)


def test_a_lesson_answer_names_its_step(db_session, user, topic) -> None:
    with pytest.raises(IntegrityError, match="learn_answers_shape_check"):
        make_lesson_answer(db_session, user, topic, step_id=None)


@pytest.mark.parametrize(
    ("fields", "constraint"),
    [
        ({"kind": "exam"}, "learn_finishes_kind_check"),
        ({"kind": "lesson"}, "learn_finishes_shape_check"),  # no lesson id
        ({"kind": "review"}, "learn_finishes_shape_check"),  # a review has no topic
    ],
)
def test_a_bad_finish_is_refused(db_session, user, topic, fields, constraint) -> None:
    level_id = seeded_subject(db_session).level_id

    with pytest.raises(IntegrityError, match=constraint):
        make_finish(db_session, user, level_id, topic, **fields)


def test_a_question_is_answered_once_in_a_set(db_session, user, topic, question) -> None:
    quick = make_set(db_session, user, topic, [question])
    make_answer(db_session, user, question, kind="quick5", set_id=quick.id)

    with pytest.raises(IntegrityError, match="learn_answers_set_idx"):
        make_answer(db_session, user, question, kind="quick5", set_id=quick.id)


def test_an_answer_cannot_name_another_students_set(db_session, user, topic, question) -> None:
    theirs = make_set(db_session, make_user(db_session), topic, [question])

    with pytest.raises(IntegrityError, match="learn_answers_user_id_set_id_fkey"):
        make_answer(db_session, user, question, kind="quick5", set_id=theirs.id)


def test_deleting_the_user_empties_every_learn_table(db_session, user, topic, question) -> None:
    other = make_user(db_session)
    for student in (user, other):
        quick = make_set(db_session, student, topic, [question])
        make_review(db_session, student, question, today())
        make_answer(db_session, student, question)
        make_answer(db_session, student, question, kind="quick5", set_id=quick.id)
        make_lesson_answer(db_session, student, topic)
        make_finish(db_session, student, seeded_subject(db_session).level_id)
        make_finish(db_session, student, seeded_subject(db_session).level_id, topic, id=quick.id)

    db_session.execute(delete(User).where(User.clerk_id == user.clerk_id))

    for model in (ReviewItem, QuickSet, LearnAnswer, LearnFinish):
        owners = set(db_session.scalars(select(model.user_id)))
        assert owners == {other.clerk_id}


def test_two_students_may_use_the_same_id(db_session, user, topic, question) -> None:
    shared = uuid.uuid4()

    make_answer(db_session, user, question, id=shared)
    make_answer(db_session, make_user(db_session), question, id=shared)
