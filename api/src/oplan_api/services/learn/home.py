"""The Learn tab for one level: the streak, today's tasks and every topic's level.

Everything is worked out on read. The web app picks the plan's tasks from this
(``lib/learn/plan.ts``), because only it knows which lessons exist.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from datetime import date, datetime
from fractions import Fraction
from zoneinfo import ZoneInfo

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, LearnFinish, QuickSet, Subject, Topic, User
from oplan_api.schemas.exams import ExamLevel
from oplan_api.schemas.learn_home import (
    LearnHome,
    LearnStreak,
    LearnTopic,
    MockToday,
    OpenQuickSet,
    ReviewToday,
    TopicDone,
)
from oplan_api.services.learn.ladder import DAILY_CAP
from oplan_api.services.learn.levels import State, TopicState, topic_states
from oplan_api.services.learn.questions import showable_ids
from oplan_api.services.learn.quick5 import fresh_topic_units, open_sets
from oplan_api.services.learn.review_list import day_bounds, due_ids, reviewed_today
from oplan_api.services.learn.streak import active_days, streak
from oplan_api.services.pool import SubjectPool, load_pools
from oplan_api.services.progress_report import level_id_of
from oplan_api.services.timeutil import local_day, utc_now
from oplan_api.services.usage import usage_for

# Days between mock exams, and in the last month before the real one.
MOCK_GAP = 7
MOCK_GAP_NEAR_EXAM = 3
NEAR_EXAM_DAYS = 30

# What to work on first: known weak spots, then topics not tried enough.
GROUPS: tuple[State, ...] = ("learning", "new", "good", "mastered")
NO_ANSWERS = TopicState(answered=0, correct=0, days=0)


def weakest_order(topic_ids: Sequence[int], states: Mapping[int, TopicState]) -> list[int]:
    """The topics, weakest first. ``topic_ids`` is in catalog order, which breaks the last ties.

    Inside a group, topics with answers come first, then the lower share right,
    then the one with more answers (a surer reading).
    """

    def key(topic_id: int) -> tuple[int, bool, Fraction, int]:
        known = states.get(topic_id, NO_ANSWERS)
        share = Fraction(known.correct, known.answered) if known.answered else Fraction(0)
        return GROUPS.index(known.state), known.answered == 0, share, -known.answered

    return sorted(topic_ids, key=key)


def mock_is_due(last_on: date | None, today: date, days_left: int | None) -> bool:
    """Whether enough days have passed since the last mock. Always when there is none."""
    if last_on is None:
        return True
    near = days_left is not None and days_left <= NEAR_EXAM_DAYS
    return (today - last_on).days >= (MOCK_GAP_NEAR_EXAM if near else MOCK_GAP)


def _mock_today(
    session: Session, user_id: str, level_id: int, tz: ZoneInfo, today: date, days_left: int | None
) -> MockToday:
    mocks = (Exam.user_id == user_id, Exam.level_id == level_id, Exam.mode == "mock")
    last_at = session.scalar(
        select(func.max(Exam.submitted_at)).where(*mocks, Exam.status == "done")
    )
    open_exam_id = session.scalar(select(Exam.id).where(*mocks, Exam.status == "in_progress"))
    last_on = local_day(last_at, tz) if last_at is not None else None
    return MockToday(
        due=mock_is_due(last_on, today, days_left),
        done_today=last_on == today,
        last_on=last_on,
        open_exam_id=open_exam_id,
    )


def _topic_done(
    session: Session, user_id: str, level_id: int, tz: ZoneInfo, today: date
) -> TopicDone | None:
    """The latest lesson or Quick 5 the student finished today at this level."""
    start, end = day_bounds(today, tz)
    row = session.execute(
        select(
            LearnFinish.kind,
            Subject.slug,
            Topic.slug,
            LearnFinish.lesson_id,
            func.cardinality(QuickSet.question_ids),
        )
        # A Daily review has no topic, so this leaves it out.
        .join(Topic, Topic.id == LearnFinish.topic_id)
        .join(Subject, Subject.id == LearnFinish.subject_id)
        # A Quick 5 finishes under its set's own id.
        .outerjoin(
            QuickSet,
            and_(
                LearnFinish.kind == "quick5",
                QuickSet.user_id == LearnFinish.user_id,
                QuickSet.id == LearnFinish.id,
            ),
        )
        .where(
            LearnFinish.user_id == user_id,
            LearnFinish.level_id == level_id,
            LearnFinish.finished_at >= start,
            LearnFinish.finished_at < end,
        )
        .order_by(LearnFinish.finished_at.desc(), LearnFinish.id.desc())
        .limit(1)
    ).first()
    if row is None:
        return None
    kind, subject, topic, lesson_id, size = row
    return TopicDone(kind=kind, subject=subject, topic=topic, lesson_id=lesson_id, size=size)


def _topics(
    session: Session,
    user_id: str,
    level_id: int,
    tz: ZoneInfo,
    today: date,
    pools: Sequence[SubjectPool],
) -> list[LearnTopic]:
    """Every active topic of the level in catalog order, with its level and rank.

    A topic with no question to give is listed too: it can still have lessons.
    """
    rows = session.execute(
        select(Topic.id, Topic.slug, Subject.id, Subject.slug)
        .join(Subject, Subject.id == Topic.subject_id)
        .where(Subject.level_id == level_id, Topic.is_active)
        .order_by(Subject.sort_order, Subject.id, Topic.sort_order, Topic.name, Topic.id)
    ).all()
    states = topic_states(session, user_id, level_id, tz)
    order = weakest_order([topic_id for topic_id, *_ in rows], states)
    ranks = {topic_id: rank for rank, topic_id in enumerate(order)}
    by_subject = {pool.subject.id: pool for pool in pools}
    started = open_sets(session, user_id, today, showable_ids(pools))
    topics = []
    for topic_id, slug, subject_id, subject in rows:
        known = states.get(topic_id, NO_ANSWERS)
        fresh = fresh_topic_units(by_subject[subject_id], topic_id)
        going = started.get(topic_id)
        topics.append(
            LearnTopic(
                subject=subject,
                topic=slug,
                state=known.state,
                answered=known.answered,
                correct=known.correct,
                rank=ranks[topic_id],
                new_left=sum(unit.size for unit in fresh),
                # What the player shows: retired questions are in neither number.
                open_set=OpenQuickSet(size=going.answered + len(going.left), left=len(going.left))
                if going is not None
                else None,
            )
        )
    return topics


def learn_home(
    session: Session,
    user: User,
    level: ExamLevel,
    settings: Settings,
    now: datetime | None = None,
) -> LearnHome:
    """The Learn tab for ``level``, in a fixed number of queries.

    The level's questions are loaded once, for the review count and for the new
    questions left in each topic.
    """
    moment = now or utc_now()
    tz = settings.tz
    today = local_day(moment, tz)
    user_id = user.clerk_id
    level_id = level_id_of(session, level)
    subjects = session.scalars(
        select(Subject).where(Subject.level_id == level_id).order_by(Subject.sort_order, Subject.id)
    ).all()
    pools = load_pools(session, user_id, subjects)

    active = active_days(session, user_id, tz)
    reviewed = reviewed_today(session, user_id, level_id, today, tz)
    due = due_ids(session, user_id, pools, today)
    days_left = (
        (user.exam_date - today).days
        if user.exam_date is not None and user.exam_date >= today
        else None
    )
    finished_lessons = session.scalars(
        select(LearnFinish.lesson_id)
        .where(
            LearnFinish.user_id == user_id,
            LearnFinish.level_id == level_id,
            LearnFinish.lesson_id.is_not(None),
        )
        .distinct()
        .order_by(LearnFinish.lesson_id)
    )
    return LearnHome(
        level=level,
        streak=LearnStreak(days=streak(active, today), today_done=today in active),
        review=ReviewToday(left=max(min(DAILY_CAP - reviewed, len(due)), 0), done_today=reviewed),
        mock=_mock_today(session, user_id, level_id, tz, today, days_left),
        topic_done=_topic_done(session, user_id, level_id, tz, today),
        exam_date=user.exam_date,
        days_left=days_left,
        topics=_topics(session, user_id, level_id, tz, today, pools),
        finished_lessons=[lesson_id for lesson_id in finished_lessons if lesson_id is not None],
        usage=usage_for(session, user_id, settings, moment),
    )
