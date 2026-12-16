"""Exams: one in progress per user, and statuses that match their timestamps."""

from datetime import UTC, datetime

import pytest
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, ExamSection, Topic, User
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)

NOW = datetime(2026, 12, 5, 9, 0, tzinfo=UTC)


def test_a_new_exam_is_in_progress_with_an_id(db_session: Session) -> None:
    exam = make_exam(db_session, make_user(db_session))
    db_session.refresh(exam)

    assert exam.id is not None
    assert exam.status == "in_progress"
    assert exam.progress == {}


def test_a_user_has_at_most_one_exam_in_progress(db_session: Session) -> None:
    user = make_user(db_session)
    make_exam(db_session, user)

    with pytest.raises(IntegrityError, match="exams_one_in_progress"):
        make_exam(db_session, user)


def test_finished_exams_do_not_block_a_new_one(db_session: Session) -> None:
    user = make_user(db_session)
    make_exam(db_session, user, status="done", submitted_at=NOW, submit_reason="submit")
    make_exam(db_session, user, status="abandoned", abandoned_at=NOW)

    make_exam(db_session, user)  # no error


def test_two_users_can_each_have_one_in_progress(db_session: Session) -> None:
    make_exam(db_session, make_user(db_session))
    make_exam(db_session, make_user(db_session))  # no error


@pytest.mark.parametrize(
    ("fields", "constraint"),
    [
        ({"status": "done"}, "exams_submitted_at_check"),
        ({"submitted_at": NOW}, "exams_submitted_at_check"),
        ({"status": "abandoned"}, "exams_abandoned_at_check"),
        ({"type": "subject"}, "exams_subject_id_check"),
        ({"per_subject": 15}, "exams_per_subject_check"),
        ({"submit_reason": "gave-up"}, "exams_submit_reason_check"),
        ({"ms_left": -1}, "exams_ms_left_check"),
    ],
)
def test_inconsistent_exams_are_rejected(db_session: Session, fields, constraint) -> None:
    with pytest.raises(IntegrityError, match=constraint):
        make_exam(db_session, make_user(db_session), **fields)


def test_a_subject_exam_names_its_subject(db_session: Session) -> None:
    math = seeded_subject(db_session)

    exam = make_exam(db_session, make_user(db_session), type="subject", subject_id=math.id)

    assert exam.subject_id == math.id


def test_deleting_a_user_deletes_their_exams_and_sections(db_session: Session) -> None:
    user = make_user(db_session)
    exam = make_exam(db_session, user)
    db_session.add(
        ExamSection(
            exam_id=exam.id,
            position=0,
            subject_id=seeded_subject(db_session).id,
            question_count=10,
            minutes=10,
        )
    )
    db_session.flush()

    db_session.execute(delete(User).where(User.clerk_id == user.clerk_id))
    db_session.expunge_all()

    assert db_session.scalars(select(Exam).where(Exam.user_id == user.clerk_id)).all() == []
    assert db_session.scalars(select(ExamSection).where(ExamSection.exam_id == exam.id)).all() == []


@pytest.fixture
def exam_with_section(db_session: Session) -> tuple[Exam, Topic]:
    math = seeded_subject(db_session)
    exam = make_exam(db_session, make_user(db_session))
    add_section(db_session, exam, math)
    return exam, make_topic(db_session, math)


def test_a_question_appears_once_per_exam(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)

    with pytest.raises(IntegrityError, match="exam_items_exam_id_question_id_key"):
        add_item(db_session, exam, question, 1)


def test_numbers_are_unique_within_an_exam(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section
    add_item(db_session, exam, make_question(db_session, topic), 0, number=1)

    with pytest.raises(IntegrityError, match="exam_items_exam_id_number_key"):
        add_item(db_session, exam, make_question(db_session, topic), 1, number=1)


def test_an_item_must_sit_in_a_section_of_its_exam(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section

    with pytest.raises(IntegrityError, match="exam_items_exam_id_section_position_fkey"):
        add_item(db_session, exam, make_question(db_session, topic), 0, section_position=3)


def test_answers_go_with_their_exam(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)
    db_session.add(
        Answer(
            exam_id=exam.id,
            position=0,
            question_id=question.id,
            chosen=None,
            key="B",
            is_correct=False,
        )
    )
    db_session.flush()

    db_session.execute(delete(Exam).where(Exam.id == exam.id))
    db_session.expunge_all()

    assert db_session.scalars(select(Answer).where(Answer.exam_id == exam.id)).all() == []


def test_an_answer_needs_an_item(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    db_session.add(
        Answer(exam_id=exam.id, position=5, question_id=question.id, key="B", is_correct=False)
    )

    with pytest.raises(IntegrityError, match="answers_exam_id_position_fkey"):
        db_session.flush()


def test_a_chosen_answer_is_a_label(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)
    db_session.add(
        Answer(
            exam_id=exam.id,
            position=0,
            question_id=question.id,
            chosen="Z",
            key="B",
            is_correct=False,
        )
    )

    with pytest.raises(IntegrityError, match="answers_chosen_check"):
        db_session.flush()


@pytest.mark.parametrize(
    "fields",
    [{"original_key": "B"}, {"regraded_at": NOW}],
    ids=["original key without a time", "time without an original key"],
)
def test_a_regraded_answer_has_both_its_original_key_and_time(
    db_session: Session, exam_with_section, fields
) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)
    db_session.add(
        Answer(
            exam_id=exam.id,
            position=0,
            question_id=question.id,
            chosen="C",
            key="C",
            is_correct=True,
            **fields,
        )
    )

    with pytest.raises(IntegrityError, match="answers_regraded_check"):
        db_session.flush()


def test_a_regraded_answer_keeps_the_key_it_was_first_graded_with(
    db_session: Session, exam_with_section
) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)
    db_session.add(
        Answer(
            exam_id=exam.id,
            position=0,
            question_id=question.id,
            chosen="C",
            key="C",
            is_correct=True,
            original_key="B",
            regraded_at=NOW,
        )
    )
    exam.regraded_at = NOW
    db_session.flush()
    db_session.expunge_all()

    answer = db_session.scalars(select(Answer).where(Answer.exam_id == exam.id)).one()
    assert (answer.key, answer.original_key, answer.regraded_at) == ("C", "B", NOW)
    assert db_session.get(Exam, exam.id).regraded_at == NOW


def test_answers_and_exams_start_without_a_regrade(db_session: Session, exam_with_section) -> None:
    exam, topic = exam_with_section
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)
    db_session.add(
        Answer(exam_id=exam.id, position=0, question_id=question.id, key="B", is_correct=False)
    )
    db_session.flush()
    db_session.expunge_all()

    answer = db_session.scalars(select(Answer).where(Answer.exam_id == exam.id)).one()
    assert (answer.original_key, answer.regraded_at) == (None, None)
    assert db_session.get(Exam, exam.id).regraded_at is None


def test_an_exam_is_a_mock_unless_it_says_otherwise(db_session: Session) -> None:
    exam = make_exam(db_session, make_user(db_session))
    db_session.refresh(exam)

    assert (exam.mode, exam.source, exam.topic_id, exam.from_exam_id) == ("mock", None, None, None)


def practice(**fields):
    """The fields of a fresh, untimed practice of one subject, plus ``fields``."""
    return {
        "mode": "practice",
        "source": "fresh",
        "timed": False,
        "per_subject": 10,
        "question_count": 10,
        **fields,
    }


def test_a_fresh_practice_can_keep_to_one_topic_of_its_subject(db_session: Session) -> None:
    math = seeded_subject(db_session)
    topic = make_topic(db_session, math)

    exam = make_exam(
        db_session,
        make_user(db_session),
        **practice(type="subject", subject_id=math.id, topic_id=topic.id),
    )

    assert exam.topic_id == topic.id


@pytest.mark.parametrize(
    ("case", "constraint"),
    [
        ("timed", "exams_practice_untimed_check"),
        ("40 per subject", "exams_practice_count_check"),
        ("no source", "exams_practice_source_check"),
        ("topic of another subject", "exams_topic_id_subject_id_fkey"),
        ("topic on a mock", "exams_topic_check"),
        ("source exam on a mock", "exams_from_exam_check"),
        ("source on a mock", "exams_practice_source_check"),
        ("unknown mode", "exams_mode_check"),
    ],
)
def test_inconsistent_practice_exams_are_rejected(db_session: Session, case, constraint) -> None:
    math = seeded_subject(db_session)
    science = seeded_subject(db_session, slug="science")
    user = make_user(db_session)
    one_subject = {"type": "subject", "subject_id": math.id}
    fields = {
        "timed": practice(timed=True),
        "40 per subject": practice(per_subject=40, question_count=40),
        "no source": practice(source=None),
        "topic of another subject": practice(
            **one_subject, topic_id=make_topic(db_session, science).id
        ),
        "topic on a mock": {**one_subject, "topic_id": make_topic(db_session, math).id},
        "source exam on a mock": {
            "from_exam_id": make_exam(
                db_session, user, status="done", submitted_at=NOW, submit_reason="submit"
            ).id
        },
        "source on a mock": {"source": "fresh"},
        "unknown mode": {"mode": "drill"},
    }[case]

    with pytest.raises(IntegrityError, match=constraint):
        make_exam(db_session, user, **fields)


def test_deleting_an_exam_keeps_the_practice_made_from_its_mistakes(db_session: Session) -> None:
    user = make_user(db_session)
    mock = make_exam(db_session, user, status="done", submitted_at=NOW, submit_reason="submit")
    drill = make_exam(db_session, user, **practice(source="mistakes", from_exam_id=mock.id))

    db_session.execute(delete(Exam).where(Exam.id == mock.id))
    db_session.expunge_all()

    assert db_session.get(Exam, drill.id).from_exam_id is None


def test_a_checked_practice_answer_can_exist_before_submit(
    db_session: Session, exam_with_section
) -> None:
    _, topic = exam_with_section
    math = seeded_subject(db_session)
    exam = make_exam(db_session, make_user(db_session), **practice())
    add_section(db_session, exam, math)
    question = make_question(db_session, topic)
    add_item(db_session, exam, question, 0)
    db_session.add(
        Answer(
            exam_id=exam.id,
            position=0,
            question_id=question.id,
            chosen="B",
            key="B",
            is_correct=True,
            checked_at=NOW,
        )
    )
    db_session.flush()
    db_session.expunge_all()

    answer = db_session.scalars(select(Answer).where(Answer.exam_id == exam.id)).one()
    assert answer.checked_at == NOW
    assert db_session.get(Exam, exam.id).status == "in_progress"
