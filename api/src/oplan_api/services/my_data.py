"""Building the "Download my data" file: what the server stores about one student.

Every query is limited to the student's own rows. Questions are named by id only:
their text, options, right answers and explanations are bank content, not the
student's data. Exam answers come from submitted exams only. An exam in progress can
already hold graded rows (a practice Check writes them), so this rule keeps the
file from saying anything about its key. Learn answers are all listed, but one to a
question in the open exam comes without its letter: exams reuse questions seen in
Learn, and the letter of a right answer is the key.

The admin audit log is left out. Its rows about a student only record the
test-account mark, which ``account.isTestAccount`` already shows.
"""

from __future__ import annotations

import uuid
from collections import defaultdict
from collections.abc import Sequence
from datetime import datetime
from zoneinfo import ZoneInfo

from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from oplan_api.models import (
    Answer,
    Exam,
    ExamItem,
    LearnAnswer,
    LearnFinish,
    Level,
    QuestionReport,
    QuickSet,
    ReviewItem,
    SavedQuestion,
    SeenQuestion,
    Subject,
    Topic,
    UsageDay,
    User,
)
from oplan_api.schemas.me import UserSettings
from oplan_api.schemas.my_data import (
    ExportAccount,
    ExportAnswer,
    ExportDiscardedExam,
    ExportExam,
    ExportLearnAnswer,
    ExportLearnFinish,
    ExportQuickSet,
    ExportReport,
    ExportReview,
    ExportSaved,
    ExportSeen,
    ExportUsageDay,
    MyData,
)
from oplan_api.services.pool import in_progress_question_ids
from oplan_api.services.records import exam_records
from oplan_api.services.reports import shown_note

ABOUT = (
    "What Oplan Aral's server stores about your account. Questions are listed by id only, and "
    "the answers of an exam are included once you submit it. Your email, password and sign-in "
    "details are kept by Clerk, our log-in service; see Settings, Email and password."
)


def _answers(
    session: Session, exam_ids: Sequence[uuid.UUID]
) -> dict[uuid.UUID, list[ExportAnswer]]:
    """The graded answers of these (submitted) exams, in exam order, by exam id."""
    if not exam_ids:
        return {}
    rows = session.execute(
        select(
            Answer.exam_id,
            ExamItem.number,
            Subject.slug,
            Topic.slug,
            Answer.question_id,
            Answer.chosen,
            Answer.is_correct,
            Answer.flagged,
        )
        .join(
            ExamItem,
            and_(ExamItem.exam_id == Answer.exam_id, ExamItem.position == Answer.position),
        )
        .join(Subject, Subject.id == ExamItem.subject_id)
        .join(Topic, Topic.id == ExamItem.topic_id)
        .where(Answer.exam_id.in_(exam_ids))
        .order_by(Answer.exam_id, Answer.position)
    )
    answers: dict[uuid.UUID, list[ExportAnswer]] = defaultdict(list)
    for exam_id, number, subject, topic, question_id, chosen, correct, flagged in rows:
        answers[exam_id].append(
            ExportAnswer(
                n=number,
                subject=subject,
                topic=topic,
                question_id=question_id,
                chosen=chosen,
                correct=correct,
                flagged=flagged,
            )
        )
    return answers


def _exams(session: Session, user_id: str, tz: ZoneInfo) -> list[ExportExam]:
    """The student's submitted and in-progress exams, newest first."""
    exams = session.scalars(
        select(Exam)
        .where(Exam.user_id == user_id, Exam.status != "abandoned")
        .order_by(Exam.created_at.desc(), Exam.id.desc())
    ).all()
    # The status read here decides, so an exam submitted between the two queries
    # is still listed as in progress, without answers.
    answers = _answers(session, [exam.id for exam in exams if exam.status == "done"])
    return [
        ExportExam(record=record, answers=answers.get(record.id, []))
        for record in exam_records(session, exams, tz)
    ]


def _discarded_exams(session: Session, user_id: str) -> list[ExportDiscardedExam]:
    rows = session.execute(
        select(
            Exam.id,
            Level.slug,
            Exam.type,
            Subject.slug,
            Exam.mode,
            Exam.source,
            Topic.slug,
            Exam.from_exam_id,
            Exam.per_subject,
            Exam.question_count,
            Exam.timed,
            Exam.created_at,
            Exam.abandoned_at,
        )
        .join(Level, Level.id == Exam.level_id)
        .outerjoin(Subject, Subject.id == Exam.subject_id)
        .outerjoin(Topic, Topic.id == Exam.topic_id)
        .where(Exam.user_id == user_id, Exam.status == "abandoned")
        .order_by(Exam.created_at.desc(), Exam.id.desc())
    )
    return [
        ExportDiscardedExam(
            id=exam_id,
            level=level,
            type=exam_type,
            subject=subject,
            mode=mode,
            source=source,
            topic=topic,
            from_exam=from_exam_id,
            per_subject=per_subject,
            question_count=question_count,
            timed=timed,
            created_at=created_at,
            discarded_at=abandoned_at,
        )
        for (
            exam_id,
            level,
            exam_type,
            subject,
            mode,
            source,
            topic,
            from_exam_id,
            per_subject,
            question_count,
            timed,
            created_at,
            abandoned_at,
        ) in rows
    ]


def _usage(session: Session, user_id: str) -> list[ExportUsageDay]:
    rows = session.execute(
        select(UsageDay.day, UsageDay.questions)
        .where(UsageDay.user_id == user_id)
        .order_by(UsageDay.day.desc())
    )
    return [ExportUsageDay(day=day, questions=questions) for day, questions in rows]


def _seen_questions(session: Session, user_id: str) -> list[ExportSeen]:
    rows = session.execute(
        select(
            SeenQuestion.question_id,
            SeenQuestion.first_seen_at,
            SeenQuestion.last_seen_at,
            SeenQuestion.times_seen,
        )
        .where(SeenQuestion.user_id == user_id)
        .order_by(SeenQuestion.last_seen_at.desc(), SeenQuestion.question_id)
    )
    return [
        ExportSeen(
            question_id=question_id,
            first_seen_at=first_seen_at,
            last_seen_at=last_seen_at,
            times_seen=times_seen,
        )
        for question_id, first_seen_at, last_seen_at, times_seen in rows
    ]


def _saved_questions(session: Session, user_id: str) -> list[ExportSaved]:
    rows = session.execute(
        select(SavedQuestion.question_id, SavedQuestion.exam_id, SavedQuestion.created_at)
        .where(SavedQuestion.user_id == user_id)
        .order_by(SavedQuestion.created_at.desc(), SavedQuestion.question_id.desc())
    )
    return [
        ExportSaved(question_id=question_id, exam_id=exam_id, saved_at=created_at)
        for question_id, exam_id, created_at in rows
    ]


def _reports(session: Session, user_id: str) -> list[ExportReport]:
    """Every report the student made (the list in Settings stops at 50), newest first."""
    rows = session.execute(
        select(
            QuestionReport.question_id,
            QuestionReport.exam_id,
            QuestionReport.reason,
            QuestionReport.note,
            QuestionReport.created_at,
            QuestionReport.status,
            QuestionReport.fixed,
            QuestionReport.resolved_at,
            shown_note(),
        )
        .join(Exam, Exam.id == QuestionReport.exam_id)
        .where(QuestionReport.reporter_id == user_id)
        .order_by(QuestionReport.id.desc())
    )
    return [
        ExportReport(
            question_id=question_id,
            exam_id=exam_id,
            reason=reason,
            note=note,
            reported_at=created_at,
            status=status,
            fixed=fixed,
            closed_at=resolved_at,
            resolution_note=resolution_note,
        )
        for (
            question_id,
            exam_id,
            reason,
            note,
            created_at,
            status,
            fixed,
            resolved_at,
            resolution_note,
        ) in rows
    ]


def _reviews(session: Session, user_id: str) -> list[ExportReview]:
    rows = session.scalars(
        select(ReviewItem)
        .where(ReviewItem.user_id == user_id)
        .order_by(ReviewItem.last_answer_at.desc(), ReviewItem.question_id)
    )
    return [ExportReview.model_validate(item) for item in rows]


def _quick_sets(session: Session, user_id: str) -> list[ExportQuickSet]:
    rows = session.execute(
        select(QuickSet.id, Subject.slug, Topic.slug, QuickSet.question_ids, QuickSet.created_at)
        .join(Subject, Subject.id == QuickSet.subject_id)
        .join(Topic, Topic.id == QuickSet.topic_id)
        .where(QuickSet.user_id == user_id)
        .order_by(QuickSet.created_at.desc(), QuickSet.id.desc())
    )
    return [
        ExportQuickSet(
            id=set_id,
            subject=subject,
            topic=topic,
            question_ids=question_ids,
            created_at=created_at,
        )
        for set_id, subject, topic, question_ids, created_at in rows
    ]


def _learn_answers(session: Session, user_id: str) -> list[ExportLearnAnswer]:
    in_open_exam = in_progress_question_ids(session, user_id)
    rows = session.execute(
        select(LearnAnswer, Subject.slug, Topic.slug)
        .join(Subject, Subject.id == LearnAnswer.subject_id)
        .join(Topic, Topic.id == LearnAnswer.topic_id)
        .where(LearnAnswer.user_id == user_id)
        .order_by(LearnAnswer.answered_at.desc(), LearnAnswer.id.desc())
    )
    return [
        ExportLearnAnswer(
            kind=answer.kind,
            subject=subject,
            topic=topic,
            question_id=answer.question_id,
            lesson_id=answer.lesson_id,
            step_id=answer.step_id,
            chosen=None if answer.question_id in in_open_exam else answer.chosen,
            correct=answer.is_correct,
            answered_at=answer.answered_at,
        )
        for answer, subject, topic in rows
    ]


def _learn_finishes(session: Session, user_id: str) -> list[ExportLearnFinish]:
    rows = session.execute(
        select(LearnFinish, Level.slug, Subject.slug, Topic.slug)
        .join(Level, Level.id == LearnFinish.level_id)
        .outerjoin(Subject, Subject.id == LearnFinish.subject_id)
        .outerjoin(Topic, Topic.id == LearnFinish.topic_id)
        .where(LearnFinish.user_id == user_id)
        .order_by(LearnFinish.finished_at.desc(), LearnFinish.id.desc())
    )
    return [
        ExportLearnFinish(
            kind=finish.kind,
            level=level,
            subject=subject,
            topic=topic,
            lesson_id=finish.lesson_id,
            finished_at=finish.finished_at,
        )
        for finish, level, subject, topic in rows
    ]


def build_my_data(session: Session, user: User, tz: ZoneInfo, now: datetime) -> MyData:
    """Everything the download holds about ``user``, in a fixed number of queries."""
    user_id = user.clerk_id
    return MyData(
        exported_at=now,
        about=ABOUT,
        account=ExportAccount(
            created_at=user.created_at,
            last_active_at=user.last_active_at,
            is_test_account=user.is_test_account,
            settings=UserSettings.model_validate(user),
        ),
        exams=_exams(session, user_id, tz),
        discarded_exams=_discarded_exams(session, user_id),
        usage=_usage(session, user_id),
        seen_questions=_seen_questions(session, user_id),
        saved_questions=_saved_questions(session, user_id),
        reports=_reports(session, user_id),
        reviews=_reviews(session, user_id),
        quick_sets=_quick_sets(session, user_id),
        learn_answers=_learn_answers(session, user_id),
        learn_finishes=_learn_finishes(session, user_id),
    )
