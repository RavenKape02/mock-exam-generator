"""Made-up graded exams with scores and topic results, written straight to the tables."""

from collections import defaultdict
from datetime import datetime

from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSubjectScore, ExamTopicResult, Subject, Topic, User
from tests.factories import make_exam


def done_exam(
    session: Session,
    user: User,
    submitted_at: datetime,
    results: dict[Topic, tuple[int, int]],
    *,
    subject: Subject | None = None,
    **fields: object,
) -> Exam:
    """A done exam whose topic results are ``results`` (topic -> (correct, total)).

    Subject scores are the sums of their topics. A one-subject exam passes ``subject``.
    """
    exam = make_exam(
        session,
        user,
        status="done",
        submitted_at=submitted_at,
        created_at=submitted_at,
        submit_reason="submit",
        type="subject" if subject is not None else "full",
        subject_id=subject.id if subject is not None else None,
        question_count=sum(total for _, total in results.values()),
        **fields,
    )
    per_subject: dict[int, list[int]] = defaultdict(lambda: [0, 0])
    for topic, (correct, total) in results.items():
        per_subject[topic.subject_id][0] += correct
        per_subject[topic.subject_id][1] += total
        session.add(
            ExamTopicResult(
                exam_id=exam.id,
                user_id=user.clerk_id,
                subject_id=topic.subject_id,
                topic_id=topic.id,
                correct=correct,
                total=total,
            )
        )
    session.add_all(
        ExamSubjectScore(exam_id=exam.id, subject_id=subject_id, correct=correct, total=total)
        for subject_id, (correct, total) in per_subject.items()
    )
    session.flush()
    return exam


def practice_exam(
    session: Session,
    user: User,
    submitted_at: datetime,
    results: dict[Topic, tuple[int, int]],
    *,
    subject: Subject,
    **fields: object,
) -> Exam:
    """A done fresh practice of one subject (untimed, 10 per subject)."""
    return done_exam(
        session,
        user,
        submitted_at,
        results,
        subject=subject,
        mode="practice",
        source="fresh",
        timed=False,
        **fields,
    )
