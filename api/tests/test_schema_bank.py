"""Bank tables: the constraints that keep a question servable."""

from datetime import UTC, datetime

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import Question, Topic
from tests.factories import make_figure, make_question, make_topic, seeded_subject


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session))


def test_a_made_up_question_gets_the_defaults(db_session: Session, topic: Topic) -> None:
    question = make_question(db_session, topic)
    db_session.refresh(question)

    assert question.origin == "bank"
    assert question.status == "active"
    assert question.key_source == "printed"
    assert question.flags == []
    assert question.created_at is not None


@pytest.mark.parametrize(
    ("fields", "constraint"),
    [
        ({"key": "F"}, "questions_key_check"),
        ({"options": [{"label": "A", "text": "only one"}]}, "questions_options_check"),
        ({"options": {"A": "not a list"}}, "questions_options_check"),
        ({"status": "removed"}, "questions_removed_at_check"),
        ({"removed_at": datetime(2026, 1, 1, tzinfo=UTC)}, "questions_removed_at_check"),
        ({"origin": "scraped"}, "questions_origin_check"),
        ({"status": "deleted"}, "questions_status_check"),
    ],
)
def test_bad_questions_are_rejected(db_session: Session, topic: Topic, fields, constraint) -> None:
    with pytest.raises(IntegrityError, match=constraint):
        make_question(db_session, topic, **fields)


def test_a_question_cannot_depend_on_itself(db_session: Session, topic: Topic) -> None:
    with pytest.raises(IntegrityError, match="questions_depends_on_check"):
        make_question(db_session, topic, id="test-self", depends_on="test-self")


def test_the_topic_must_belong_to_the_question_subject(db_session: Session, topic: Topic) -> None:
    other_subject = seeded_subject(db_session, "college", "science")

    with pytest.raises(IntegrityError, match="questions_topic_id_subject_id_fkey"):
        make_question(db_session, topic, subject_id=other_subject.id)


def test_a_removed_question_keeps_its_row(db_session: Session, topic: Topic) -> None:
    question = make_question(db_session, topic)
    question.status = "removed"
    question.removed_at = datetime(2026, 1, 1, tzinfo=UTC)
    db_session.flush()

    assert db_session.get(Question, question.id) is not None


def test_a_figure_starts_with_no_copies(db_session: Session) -> None:
    figure = make_figure(db_session, seeded_subject(db_session))
    db_session.refresh(figure)
    assert figure.variant_widths == []


@pytest.mark.parametrize("widths", [[480, 960, 1200, 1300, 1400], [0], [480, -1]])
def test_bad_copy_widths_are_rejected(db_session: Session, widths: list[int]) -> None:
    figure = make_figure(db_session, seeded_subject(db_session))
    figure.variant_widths = widths
    with pytest.raises(IntegrityError, match="figures_variant_widths_check"):
        db_session.flush()
