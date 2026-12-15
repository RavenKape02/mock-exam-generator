"""Building an exam for a user and describing it as the new-exam page's plan."""

from __future__ import annotations

from collections import Counter

from sqlalchemy.orm import Session

from oplan_api.schemas.exams import ExamPlan, PlanSubject, PlanTopic
from oplan_api.schemas.usage import Usage
from oplan_api.services.builder import SubjectBuild, build_exam, section_minutes
from oplan_api.services.planner import topic_history
from oplan_api.services.pool import load_pools
from oplan_api.services.scope import ExamScope


def build_for(
    session: Session, user_id: str, scope: ExamScope, per_subject: int, seed: int
) -> list[SubjectBuild]:
    """Load the pools and past results for ``scope`` and build every subject."""
    pools = load_pools(session, user_id, scope.subjects)
    history = topic_history(session, user_id, [s.id for s in scope.subjects])
    return build_exam(pools, per_subject, history, seed)


def plan_subject(build: SubjectBuild, minutes_per_question: float) -> PlanSubject:
    """Counts per topic as built (a ``depends_on`` chain counts for its root's topic).

    ``unseen`` comes from the same pool the build used, so it needs no extra query:
    a question counts when the user never saw it and it is not in their in-progress
    exam (the ``blocked`` ones, which the builder may not pick either).
    """
    targets = {t.topic_id: t for t in build.targets}
    unseen = Counter(
        q.topic_id for q in build.pool.questions if q.last_seen_at is None and not q.blocked
    )
    return PlanSubject(
        slug=build.pool.subject.slug,
        topics=[
            PlanTopic(
                slug=topic.slug,
                name=topic.name,
                count=build.charged.get(topic.id, 0),
                missed=(float(rate) if (rate := targets[topic.id].miss_rate) is not None else None),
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


def exam_plan(builds: list[SubjectBuild], minutes_per_question: float, usage: Usage) -> ExamPlan:
    """The plan of every subject, with the totals the new-exam page shows.

    ``charge`` is what ``start_exam`` takes from today's limit: every question built.
    """
    subjects = [plan_subject(build, minutes_per_question) for build in builds]
    total = sum(s.total for s in subjects)
    return ExamPlan(
        subjects=subjects,
        total=total,
        minutes=sum(s.minutes for s in subjects),
        usage=usage,
        repeats=sum(s.repeats for s in subjects),
        short_by=sum(s.short_by for s in subjects),
        charge=total,
    )
