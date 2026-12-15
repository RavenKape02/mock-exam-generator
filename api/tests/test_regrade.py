"""Re-grading past answers when a question's key is fixed (services/regrade.py)."""

import uuid

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import (
    Answer,
    AuditLog,
    Exam,
    ExamSubjectScore,
    ExamTopicResult,
    Question,
    Subject,
    Topic,
    User,
)
from oplan_api.schemas.admin.questions import QuestionEdit
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.admin.question_edit import edit_question, locked_question
from oplan_api.services.check import check_item
from oplan_api.services.regrade import RegradeResult, regrade_question
from oplan_api.services.submit import submit_exam
from oplan_api.services.timeutil import utc_now
from tests.factories import add_item, add_section, make_exam, make_question, make_user
from tests.papers import PaperExam, paper_exam

ADMIN = "user_regradeadmin1"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id="user_regrade1")


def submitted(session: Session, user: User) -> PaperExam:
    """Math: right (B), right (E). Science: right (B), wrong (A), blank.

    Every key but the second is B.
    """
    built = paper_exam(session, user)
    first, second, third, fourth, fifth = built.ids
    answers = {first: "B", second: "E", third: "B", fourth: "A", fifth: None}
    submit_exam(session, built.exam, SubmitExam(answers=answers, reason="submit"))
    return built


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    return submitted(db_session, user)


def regrade(session: Session, question: Question, key: str, now=None) -> RegradeResult:
    """Re-grade as the admin edit does, then forget what the session had cached."""
    locked_question(session, question.id)
    question.key = key
    session.flush()
    result = regrade_question(session.connection(), question.id, key, now or utc_now())
    session.expire_all()
    return result


def answer(session: Session, exam_id: uuid.UUID, position: int) -> Answer:
    row = session.get(Answer, (exam_id, position))
    assert row is not None
    return row


def subject_scores(session: Session, exam_id: uuid.UUID) -> list[tuple[int, int]]:
    return [
        (row.correct, row.total)
        for row in session.scalars(
            select(ExamSubjectScore)
            .where(ExamSubjectScore.exam_id == exam_id)
            .order_by(ExamSubjectScore.subject_id)
        )
    ]


def topic_results(session: Session, exam_id: uuid.UUID) -> list[tuple[int, int]]:
    return [
        (row.correct, row.total)
        for row in session.scalars(
            select(ExamTopicResult)
            .where(ExamTopicResult.exam_id == exam_id)
            .order_by(ExamTopicResult.topic_id)
        )
    ]


def regraded_at(session: Session, exam_id: uuid.UUID):
    return session.scalar(select(Exam.regraded_at).where(Exam.id == exam_id))


def one_question_exam(session: Session, user: User, question: Question) -> Exam:
    exam = make_exam(session, user, question_count=1)
    subject = session.get(Subject, question.subject_id)
    assert subject is not None
    add_section(session, exam, subject)
    add_item(session, exam, question, 0)
    return exam


def test_the_tallies_start_as_graded(db_session: Session, built: PaperExam) -> None:
    exam_id = built.exam.id

    assert subject_scores(db_session, exam_id) == [(2, 2), (1, 3)]
    assert topic_results(db_session, exam_id) == [(2, 2), (1, 3)]
    assert regraded_at(db_session, exam_id) is None


def test_a_wrong_answer_becomes_right(db_session: Session, built: PaperExam) -> None:
    exam_id, now = built.exam.id, utc_now()

    result = regrade(db_session, built.questions[3], "A", now)

    assert result == RegradeResult(answers=1, exams=1, score_changes=1)
    row = answer(db_session, exam_id, 3)
    assert (row.chosen, row.key, row.is_correct) == ("A", "A", True)
    assert (row.original_key, row.regraded_at) == ("B", now)
    assert subject_scores(db_session, exam_id) == [(2, 2), (2, 3)]
    assert topic_results(db_session, exam_id) == [(2, 2), (2, 3)]
    assert regraded_at(db_session, exam_id) == now


def test_a_right_answer_becomes_wrong(db_session: Session, built: PaperExam) -> None:
    exam_id = built.exam.id

    result = regrade(db_session, built.questions[0], "C")

    assert result == RegradeResult(answers=1, exams=1, score_changes=1)
    row = answer(db_session, exam_id, 0)
    assert (row.chosen, row.key, row.is_correct, row.original_key) == ("B", "C", False, "B")
    assert subject_scores(db_session, exam_id) == [(1, 2), (1, 3)]
    assert topic_results(db_session, exam_id) == [(1, 2), (1, 3)]


def test_a_blank_stays_wrong(db_session: Session, built: PaperExam) -> None:
    exam_id = built.exam.id

    result = regrade(db_session, built.questions[4], "C")

    assert result == RegradeResult(answers=1, exams=1, score_changes=0)
    row = answer(db_session, exam_id, 4)
    assert (row.chosen, row.key, row.is_correct, row.original_key) == (None, "C", False, "B")
    assert subject_scores(db_session, exam_id) == [(2, 2), (1, 3)]
    assert regraded_at(db_session, exam_id) is not None  # the key it was graded with changed


def test_other_questions_in_the_exam_are_untouched(db_session: Session, built: PaperExam) -> None:
    exam_id = built.exam.id

    regrade(db_session, built.questions[3], "A")

    for position in (0, 1, 2, 4):
        row = answer(db_session, exam_id, position)
        assert (row.original_key, row.regraded_at) == (None, None)
    assert [answer(db_session, exam_id, p).key for p in (0, 1, 2, 4)] == ["B", "E", "B", "B"]


def test_a_second_fix_keeps_the_first_key(db_session: Session, built: PaperExam) -> None:
    exam_id = built.exam.id
    regrade(db_session, built.questions[3], "A")

    result = regrade(db_session, built.questions[3], "C")

    assert result == RegradeResult(answers=1, exams=1, score_changes=1)
    row = answer(db_session, exam_id, 3)
    assert (row.key, row.is_correct, row.original_key) == ("C", False, "B")
    assert subject_scores(db_session, exam_id) == [(2, 2), (1, 3)]


def test_a_key_put_back_clears_the_marks(db_session: Session, built: PaperExam) -> None:
    exam_id = built.exam.id
    regrade(db_session, built.questions[3], "A")

    result = regrade(db_session, built.questions[3], "B")

    assert result == RegradeResult(answers=1, exams=1, score_changes=1)
    row = answer(db_session, exam_id, 3)
    assert (row.key, row.is_correct, row.original_key, row.regraded_at) == ("B", False, None, None)
    assert subject_scores(db_session, exam_id) == [(2, 2), (1, 3)]
    assert topic_results(db_session, exam_id) == [(2, 2), (1, 3)]
    assert regraded_at(db_session, exam_id) is None


def test_the_exam_stays_marked_while_another_answer_is_regraded(
    db_session: Session, built: PaperExam
) -> None:
    exam_id = built.exam.id
    regrade(db_session, built.questions[0], "C")
    regrade(db_session, built.questions[3], "A")

    regrade(db_session, built.questions[3], "B")

    assert answer(db_session, exam_id, 0).original_key == "B"
    assert regraded_at(db_session, exam_id) is not None


def test_every_exam_with_the_question_is_regraded(
    db_session: Session, user: User, built: PaperExam
) -> None:
    other = one_question_exam(db_session, user, built.questions[3])
    submit_exam(db_session, other, SubmitExam(answers={built.ids[3]: "A"}, reason="submit"))

    result = regrade(db_session, built.questions[3], "A")

    assert result == RegradeResult(answers=2, exams=2, score_changes=2)
    assert answer(db_session, other.id, 0).is_correct is True
    assert subject_scores(db_session, other.id) == [(1, 1)]
    assert regraded_at(db_session, other.id) is not None


def test_a_question_nobody_answered_regrades_nothing(
    db_session: Session, user: User, built: PaperExam
) -> None:
    running = one_question_exam(db_session, user, built.questions[3])  # in progress: no answers
    topic = db_session.get(Topic, built.questions[3].topic_id)
    assert topic is not None
    unused = make_question(db_session, topic)  # in no exam at all

    assert regrade(db_session, unused, "A") == RegradeResult(0, 0, 0)
    assert regrade(db_session, built.questions[3], "B") == RegradeResult(0, 0, 0)  # same key
    assert regraded_at(db_session, running.id) is None
    assert regraded_at(db_session, built.exam.id) is None


def test_in_progress_exams_get_no_regraded_at(db_session: Session, user: User) -> None:
    # A practice Check writes an answer row before the exam is submitted (R10).
    built = paper_exam(db_session, user)
    question = built.questions[0]
    db_session.add(
        Answer(
            exam_id=built.exam.id,
            position=0,
            question_id=question.id,
            chosen="C",
            key="B",
            is_correct=False,
        )
    )
    db_session.flush()

    result = regrade(db_session, question, "C")

    assert result == RegradeResult(answers=1, exams=1, score_changes=1)
    row = answer(db_session, built.exam.id, 0)
    assert (row.key, row.is_correct, row.original_key) == ("C", True, "B")
    assert regraded_at(db_session, built.exam.id) is None
    assert subject_scores(db_session, built.exam.id) == []


def test_regrade_updates_a_checked_in_progress_practice_answer(
    db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, mode="practice", source="fresh", timed=False)
    first = built.questions[0]
    check_item(db_session, built.exam, 0, "C", utc_now())  # wrong while the key is B

    result = regrade(db_session, first, "C")

    assert result == RegradeResult(answers=1, exams=1, score_changes=1)
    row = answer(db_session, built.exam.id, 0)
    assert (row.chosen, row.key, row.is_correct, row.original_key) == ("C", "C", True, "B")
    assert row.checked_at is not None
    # The exam is still in progress: no scores yet and no regraded_at.
    assert subject_scores(db_session, built.exam.id) == []
    assert topic_results(db_session, built.exam.id) == []
    assert regraded_at(db_session, built.exam.id) is None

    # The later submit keeps the checked row, graded with the new key.
    exam = db_session.get(Exam, built.exam.id)
    assert exam is not None
    assert submit_exam(db_session, exam, SubmitExam(answers={first.id: "B"}, reason="submit"))
    row = answer(db_session, built.exam.id, 0)
    assert (row.chosen, row.key, row.is_correct) == ("C", "C", True)
    # Math: the checked C (right now) and a blank. Science: three blanks.
    assert subject_scores(db_session, built.exam.id) == [(1, 2), (0, 3)]


def edit_for(question: Question, topic_slug: str, **changes: object) -> QuestionEdit:
    values: dict[str, object] = {
        "topic": topic_slug,
        "stem": question.stem,
        "options": question.options,
        "key": question.key,
        "explanation": question.explanation,
    }
    values.update(changes)
    return QuestionEdit.model_validate(values)


def regrade_audits(session: Session, question_id: str) -> list[AuditLog]:
    return list(
        session.scalars(
            select(AuditLog).where(
                AuditLog.target_id == question_id, AuditLog.action == "question.regrade"
            )
        )
    )


def test_an_edit_that_keeps_the_key_regrades_nothing(db_session: Session, built: PaperExam) -> None:
    question = built.questions[3]
    locked_question(db_session, question.id)

    assert edit_question(db_session, question, edit_for(question, "biology", stem="New?"), ADMIN)

    db_session.expire_all()
    row = answer(db_session, built.exam.id, 3)
    assert (row.key, row.original_key) == ("B", None)
    assert regrade_audits(db_session, question.id) == []


def test_an_edit_that_changes_the_key_regrades_and_logs_it(
    db_session: Session, built: PaperExam
) -> None:
    question = built.questions[3]
    locked_question(db_session, question.id)

    assert edit_question(db_session, question, edit_for(question, "biology", key="A"), ADMIN)

    db_session.expire_all()
    assert answer(db_session, built.exam.id, 3).is_correct is True
    (entry,) = regrade_audits(db_session, question.id)
    assert (entry.actor_id, entry.before, entry.after) == (
        ADMIN,
        {"key": "B"},
        {"key": "A", "answers": 1, "exams": 1, "scoreChanges": 1},
    )
    assert regraded_at(db_session, built.exam.id) == question.edited_at
