from datetime import timedelta
from fractions import Fraction

from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamTopicResult, User
from oplan_api.services.planner import RECENT_EXAMS, TopicHistory, topic_history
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
    fields.setdefault("submitted_at", utc_now())
    return make_exam(session, user, status="done", **fields)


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


def test_only_the_latest_five_exams_with_a_topic_count(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    algebra = make_topic(db_session, math)
    start = utc_now() - timedelta(days=10)
    oldest = done_exam(db_session, user, submitted_at=start)
    add_result(db_session, oldest, algebra.id, math.id, correct=0, total=10)
    for day in range(1, 6):
        exam = done_exam(db_session, user, submitted_at=start + timedelta(days=day))
        add_result(db_session, exam, algebra.id, math.id, correct=8, total=10)

    history = topic_history(db_session, user.clerk_id, [math.id])

    assert RECENT_EXAMS == 5
    assert history == {algebra.id: TopicHistory(correct=40, total=50)}


def test_topic_practice_does_not_push_out_other_topics(db_session: Session) -> None:
    user = make_user(db_session)
    math = seeded_subject(db_session, slug="math")
    algebra = make_topic(db_session, math)
    geometry = make_topic(db_session, math)
    start = utc_now() - timedelta(days=10)
    full = done_exam(db_session, user, submitted_at=start)
    add_result(db_session, full, algebra.id, math.id, correct=2, total=10)
    add_result(db_session, full, geometry.id, math.id, correct=3, total=10)
    for day in range(1, 7):
        drill = done_exam(
            db_session,
            user,
            type="subject",
            subject_id=math.id,
            submitted_at=start + timedelta(days=day),
        )
        add_result(db_session, drill, algebra.id, math.id, correct=5, total=5)

    history = topic_history(db_session, user.clerk_id, [math.id])

    assert history == {
        algebra.id: TopicHistory(correct=25, total=25),
        geometry.id: TopicHistory(correct=3, total=10),
    }
