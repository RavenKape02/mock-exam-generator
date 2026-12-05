"""Result tables: scores never exceed their totals and go with the exam."""

import pytest
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSubjectScore, ExamTopicResult
from tests.factories import make_exam, make_topic, make_user, seeded_subject


def test_a_score_cannot_exceed_its_total(db_session: Session) -> None:
    exam = make_exam(db_session, make_user(db_session))
    db_session.add(
        ExamSubjectScore(
            exam_id=exam.id, subject_id=seeded_subject(db_session).id, correct=11, total=10
        )
    )

    with pytest.raises(IntegrityError, match="exam_subject_scores_total_check"):
        db_session.flush()


def test_topic_results_go_with_their_exam(db_session: Session) -> None:
    user = make_user(db_session)
    exam = make_exam(db_session, user)
    math = seeded_subject(db_session)
    topic = make_topic(db_session, math)
    db_session.add_all(
        [
            ExamSubjectScore(exam_id=exam.id, subject_id=math.id, correct=7, total=10),
            ExamTopicResult(
                exam_id=exam.id,
                user_id=user.clerk_id,
                subject_id=math.id,
                topic_id=topic.id,
                correct=3,
                total=4,
            ),
        ]
    )
    db_session.flush()

    db_session.execute(delete(Exam).where(Exam.id == exam.id))
    db_session.expunge_all()

    assert db_session.scalars(select(ExamSubjectScore)).all() == []
    assert db_session.scalars(select(ExamTopicResult)).all() == []
