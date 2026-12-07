from fractions import Fraction

from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamTopicResult, User
from oplan_api.services.planner import TopicHistory, topic_history
from oplan_api.services.timeutil import utc_now
from tests.factories import make_exam, make_topic, make_user, seeded_subject


def add_result(
    session: Session, exam: Exam, topic_id: int, subject_id: int, correct: int, total: int
) -> None:
    session.add(
        ExamTopicResult(
            exam_id=exam.id,
            user_id=exam.user_id,
            subject_id=subject_id,
            topic_id=topic_id,
            correct=correct,
            total=total,
        )
    )
    session.flush()


def done_exam(session: Session, user: User, **fields: object) -> Exam:
    return make_exam(session, user, status="done", submitted_at=utc_now(), **fields)


def test_miss_rate_is_the_share_answered_wrong() -> None:
    assert TopicHistory(correct=3, total=4).miss_rate == Fraction(1, 4)
    assert TopicHistory(correct=0, total=0).miss_rate == 0


def test_history_sums_done_exams_of_any_type(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    algebra = make_topic(db_session, math)
    geometry = make_topic(db_session, math)
    full = done_exam(db_session, user)
    single = done_exam(db_session, user, type="subject", subject_id=math.id)
    add_result(db_session, full, algebra.id, math.id, correct=6, total=10)
    add_result(db_session, single, algebra.id, math.id, correct=4, total=10)
    add_result(db_session, single, geometry.id, math.id, correct=5, total=5)

    history = topic_history(db_session, user.clerk_id, [math.id])

    assert history == {
        algebra.id: TopicHistory(correct=10, total=20),
        geometry.id: TopicHistory(correct=5, total=5),
    }


def test_history_ignores_other_users_subjects_and_unfinished_exams(db_session: Session) -> None:
    user = make_user(db_session)
    other = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    algebra = make_topic(db_session, math)
    physics = make_topic(db_session, science)
    in_progress = make_exam(db_session, user)
    add_result(db_session, in_progress, algebra.id, math.id, correct=0, total=10)
    add_result(db_session, done_exam(db_session, other), algebra.id, math.id, 0, 10)
    add_result(db_session, done_exam(db_session, user), physics.id, science.id, 0, 10)

    assert topic_history(db_session, user.clerk_id, [math.id]) == {}
    assert topic_history(db_session, user.clerk_id, []) == {}
