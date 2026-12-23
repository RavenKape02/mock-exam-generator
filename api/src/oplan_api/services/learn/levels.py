"""Topic levels: how well a student knows each topic, from their latest answers there.

Only answers to bank questions count: submitted exams and practice, Quick 5 and
review. Lesson steps are guided and can be repeated, so they would make a topic
look better known than it is. Nothing is stored: a level is worked out on read.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal
from zoneinfo import ZoneInfo

from sqlalchemy import Date, and_, cast, func, literal, null, select, union_all
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, ExamItem, LearnAnswer, Subject

State = Literal["new", "learning", "good", "mastered"]

# A level looks at this many of the newest answers.
WINDOW = 10
# With fewer answers than this, it is too early to tell.
MIN_ANSWERS = 5


def state_of(answered: int, correct: int, days: int) -> State:
    """The level for ``correct`` of the last ``answered`` answers, given over ``days`` days.

    Good is 70% right and Mastered 90%. Mastered also needs a full window and
    answers on two days, so one lucky sitting is not enough.
    """
    if answered < MIN_ANSWERS:
        return "new"
    if 10 * correct >= 9 * answered and answered == WINDOW and days >= 2:
        return "mastered"
    if 10 * correct >= 7 * answered:
        return "good"
    return "learning"


@dataclass(frozen=True, slots=True)
class TopicState:
    """A topic's newest answers (10 at most), and on how many days it was ever answered."""

    answered: int
    correct: int
    days: int

    @property
    def state(self) -> State:
        return state_of(self.answered, self.correct, self.days)


def topic_states(
    session: Session, user_id: str, level_id: int, tz: ZoneInfo
) -> dict[int, TopicState]:
    """Each topic of the level the student has answered, by topic id, in one query.

    A blank is not an answer. An exam's answers count from its submit, for the
    topic the exam was built with. They share one time, so ties go to the exam,
    then to the higher id and position (the order a key fix uses too): the
    window never changes by itself. The days are counted over all the answers,
    not only the newest, because one mock can fill the whole window.
    """
    in_exams = (
        select(
            ExamItem.topic_id,
            Answer.is_correct,
            Exam.submitted_at.label("at"),
            literal(1).label("source"),
            Exam.id.label("source_id"),
            Answer.position,
        )
        .join(
            ExamItem,
            and_(ExamItem.exam_id == Answer.exam_id, ExamItem.position == Answer.position),
        )
        .join(Exam, Exam.id == Answer.exam_id)
        .where(
            Exam.user_id == user_id,
            Exam.level_id == level_id,
            Exam.status == "done",
            Answer.chosen.is_not(None),
        )
    )
    in_learn = (
        select(
            LearnAnswer.topic_id,
            LearnAnswer.is_correct,
            LearnAnswer.answered_at,
            literal(0),
            LearnAnswer.id,
            null(),
        )
        .join(Subject, Subject.id == LearnAnswer.subject_id)
        .where(
            LearnAnswer.user_id == user_id,
            LearnAnswer.question_id.is_not(None),
            Subject.level_id == level_id,
        )
    )
    both = union_all(in_exams, in_learn).subquery()
    newest_first = (
        func.row_number()
        .over(
            partition_by=both.c.topic_id,
            order_by=(
                both.c.at.desc(),
                both.c.source.desc(),
                both.c.source_id.desc(),
                both.c.position.desc(),
            ),
        )
        .label("n")
    )
    ranked = select(
        both.c.topic_id,
        both.c.is_correct,
        cast(func.timezone(tz.key, both.c.at), Date).label("day"),
        newest_first,
    ).subquery()
    in_window = ranked.c.n <= WINDOW
    rows = session.execute(
        select(
            ranked.c.topic_id,
            func.count().filter(in_window),
            func.count().filter(in_window, ranked.c.is_correct),
            func.count(ranked.c.day.distinct()),
        ).group_by(ranked.c.topic_id)
    )
    return {
        topic_id: TopicState(answered=answered, correct=correct, days=days)
        for topic_id, answered, correct, days in rows
    }
