"""Made-up graded exams with scores and topic results, written straight to the tables."""

from collections import defaultdict
from collections.abc import Sequence
from datetime import datetime

from sqlalchemy.orm import Session

from oplan_api.models import (
    Answer,
    Exam,
    ExamSubjectScore,
    ExamTopicResult,
    Question,
    Subject,
    Topic,
    User,
)
from tests.factories import add_item, add_section, make_exam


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


def answered_exam(
    session: Session,
    user: User,
    at: datetime,
    answers: Sequence[tuple[Question, str | None]],
    *,
    status: str = "done",
    **fields: object,
) -> Exam:
    """An exam with one item and one graded ``answers`` row per ``(question, chosen)``.

    ``chosen`` None is a blank. Sections follow the questions' subjects in order of
    first use. A done exam is submitted at ``at``; any other status (an in-progress
    practice with checked rows) gets no submit time and its rows a ``checked_at``.
    """
    done = status == "done"
    exam = make_exam(
        session,
        user,
        status=status,
        created_at=at,
        submitted_at=at if done else None,
        submit_reason="submit" if done else None,
        question_count=len(answers),
        **fields,
    )
    sections: dict[int, int] = {}
    for question, _ in answers:
        if question.subject_id not in sections:
            sections[question.subject_id] = len(sections)
            subject = session.get(Subject, question.subject_id)
            assert subject is not None
            add_section(session, exam, subject, sections[question.subject_id])
    for position, (question, chosen) in enumerate(answers):
        add_item(session, exam, question, position, section_position=sections[question.subject_id])
        session.add(
            Answer(
                exam_id=exam.id,
                position=position,
                question_id=question.id,
                chosen=chosen,
                key=question.key,
                is_correct=chosen == question.key,
                checked_at=None if done else at,
            )
        )
    session.flush()
    return exam
