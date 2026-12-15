"""Building an exam for a user and describing it as the new-exam page's plan."""

from __future__ import annotations

from collections import Counter

from sqlalchemy.orm import Session

from oplan_api.schemas.exams import ExamPlan, PlanSubject, PlanTopic
from oplan_api.schemas.usage import Usage
from oplan_api.services.builder import SubjectBuild, build_exam, section_minutes
from oplan_api.services.mistakes import build_mistakes, mistake_ids
from oplan_api.services.planner import topic_history
from oplan_api.services.pool import load_pools
from oplan_api.services.scope import ExamSpec
from oplan_api.services.units import build_units


def build_for(session: Session, user_id: str, spec: ExamSpec, seed: int) -> list[SubjectBuild]:
    """Load the pools and past results for ``spec``'s subjects and build every subject.

    A mock and a fresh practice run the same builder; a fresh practice has one
    subject, ``per_subject`` questions in all, and may keep to one topic. A
    mistakes practice takes up to ``per_subject`` questions in all from the
    user's mistakes: of ``spec.from_exam``, or of every done exam of the level.
    """
    subjects = spec.scope.subjects
    pools = load_pools(session, user_id, subjects)
    history = topic_history(session, user_id, [s.id for s in subjects])
    if spec.source == "mistakes":
        mistakes = mistake_ids(
            session,
            user_id,
            spec.scope.level.id,
            [s.id for s in subjects],
            spec.from_exam.id if spec.from_exam is not None else None,
        )
        return build_mistakes(pools, mistakes, spec.per_subject, history, seed)
    topic_id = spec.topic.id if spec.topic is not None else None
    return build_exam(pools, spec.per_subject, history, seed, topic_id)


def plan_subject(build: SubjectBuild, minutes_per_question: float) -> PlanSubject:
    """Counts per topic as built (a ``depends_on`` chain counts for its root's topic).

    ``unseen`` comes from the same pool the build used, so it needs no extra query:
    a question counts when the user never saw it and it is not in their in-progress
    exam (the ``blocked`` ones, which the builder may not pick either). Only the
    questions of servable units count: a dependent whose parent cannot be served
    is never picked, so it is not offered as new. Like ``count``, a unit's
    questions count for its root's topic.

    A topic practice has a target for its one topic only; every other topic of
    the subject is listed with count 0 and its miss rate from the user's history.
    """
    targets = {t.topic_id: t for t in build.targets}

    def missed(topic_id: int) -> float | None:
        if (target := targets.get(topic_id)) is not None:
            rate = target.miss_rate
        else:
            past = build.history.get(topic_id)
            rate = past.miss_rate if past is not None and past.total > 0 else None
        return float(rate) if rate is not None else None

    unseen = Counter(
        unit.topic_id
        for unit in build_units(build.pool.questions)
        for q in unit.questions
        if q.last_seen_at is None and not q.blocked
    )
    return PlanSubject(
        slug=build.pool.subject.slug,
        topics=[
            PlanTopic(
                slug=topic.slug,
                name=topic.name,
                count=build.charged.get(topic.id, 0),
                missed=missed(topic.id),
                unseen=unseen[topic.id],
            )
            for topic in build.pool.topics
        ],
        total=build.count,
        minutes=section_minutes(build.count, minutes_per_question),
        unseen=unseen.total(),
        repeats=len(build.repeats),
        short_by=build.short_by,
    )


def exam_plan(
    builds: list[SubjectBuild],
    minutes_per_question: float,
    usage: Usage,
    charges_limit: bool = True,
) -> ExamPlan:
    """The plan of every subject, with the totals the new-exam page shows.

    ``charge`` is what ``start_exam`` takes from today's limit: every question
    built, or nothing when the exam does not charge the limit (``ExamSpec.charges_limit``).
    ``mistakes`` is set for a mistakes practice only: the retryable mistakes in its
    scope before the count cap (its ``repeats`` are 0, see ``SubjectBuild.repeats``).
    """
    subjects = [plan_subject(build, minutes_per_question) for build in builds]
    total = sum(s.total for s in subjects)
    mistakes = [b.mistakes for b in builds if b.mistakes is not None]
    return ExamPlan(
        subjects=subjects,
        total=total,
        minutes=sum(s.minutes for s in subjects),
        usage=usage,
        repeats=sum(s.repeats for s in subjects),
        short_by=sum(s.short_by for s in subjects),
        charge=total if charges_limit else 0,
        mistakes=sum(mistakes) if mistakes else None,
    )
