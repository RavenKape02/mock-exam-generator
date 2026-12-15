"""``start_exam``'s late failure paths, and the daily-limit gate for exams not charged."""

from datetime import UTC, datetime

import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamItem, ExamSection, UsageDay
from oplan_api.services import exam_create
from oplan_api.services.exam_create import DailyLimitError, ExamInProgressError, start_exam
from oplan_api.services.scope import ExamSpec, resolve_scope
from oplan_api.services.timeutil import local_day
from tests.conftest import make_settings
from tests.factories import make_exam, make_question, make_topic, make_user, seeded_subject

NOW = datetime(2026, 12, 5, 3, 0, tzinfo=UTC)


def _math_bank(session: Session, questions: int = 12) -> None:
    topic = make_topic(session, seeded_subject(session, "college", "math"))
    for _ in range(questions):
        make_question(session, topic)


def _count(session: Session, model: type) -> int:
    return session.scalar(select(func.count()).select_from(model)) or 0


def test_an_exam_started_by_a_racing_request_is_reported(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    _math_bank(db_session)
    user = make_user(db_session)
    raced = make_exam(db_session, user)
    db_session.commit()  # the racing request's exam is already saved
    spec = ExamSpec(resolve_scope(db_session, "college", "subject", "math"), 10, True)
    # The first check runs before the other request's insert, so it sees nothing.
    checks = iter([None])
    real_check = exam_create.in_progress_exam_id
    monkeypatch.setattr(
        exam_create,
        "in_progress_exam_id",
        lambda session, user_id: next(checks, None) or real_check(session, user_id),
    )

    with pytest.raises(ExamInProgressError) as caught:
        start_exam(db_session, user.clerk_id, spec, 7, make_settings(), now=NOW)

    assert caught.value.exam_id == raced.id
    assert _count(db_session, Exam) == 1
    assert _count(db_session, UsageDay) == 0


def test_a_used_up_limit_is_refused_before_building(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    _math_bank(db_session)
    user = make_user(db_session)
    settings = make_settings()
    day = local_day(NOW, settings.tz)
    db_session.add(UsageDay(user_id=user.clerk_id, day=day, questions=settings.daily_limit))
    db_session.flush()
    spec = ExamSpec(resolve_scope(db_session, "college", "subject", "math"), 10, True)

    def no_build(*args, **kwargs):
        raise AssertionError("the exam should not be built")

    monkeypatch.setattr(exam_create, "build_for", no_build)

    with pytest.raises(DailyLimitError) as caught:
        start_exam(db_session, user.clerk_id, spec, 7, settings, now=NOW)

    assert (caught.value.used_today, caught.value.left) == (settings.daily_limit, 0)
    assert _count(db_session, Exam) == 0


def test_a_limit_used_up_while_building_rolls_the_exam_back(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    _math_bank(db_session)
    user = make_user(db_session)
    settings = make_settings()
    day = local_day(NOW, settings.tz)
    db_session.commit()
    spec = ExamSpec(resolve_scope(db_session, "college", "subject", "math"), 10, True)

    charged: list[int] = []

    def refused_charge(session, user_id, charge_day, questions, limit):
        # Another tab used up the limit after the pre-check passed.
        charged.append(questions)
        return None

    monkeypatch.setattr(exam_create, "charge_questions", refused_charge)

    with pytest.raises(DailyLimitError) as caught:
        start_exam(db_session, user.clerk_id, spec, 7, settings, now=NOW)

    assert charged == [10]
    assert (caught.value.used_today, caught.value.left) == (0, settings.daily_limit)
    assert _count(db_session, Exam) == 0
    assert _count(db_session, ExamSection) == 0
    assert _count(db_session, ExamItem) == 0
    assert db_session.get(UsageDay, (user.clerk_id, day)) is None


def test_an_exam_that_does_not_charge_skips_the_limit(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    _math_bank(db_session)
    user = make_user(db_session)
    settings = make_settings()
    day = local_day(NOW, settings.tz)
    db_session.add(UsageDay(user_id=user.clerk_id, day=day, questions=settings.daily_limit))
    db_session.flush()
    scope = resolve_scope(db_session, "college", "subject", "math")
    fresh = ExamSpec(scope, 10, False, mode="practice", source="fresh")
    mistakes = ExamSpec(scope, 10, False, mode="practice", source="mistakes")
    # Retrying mistakes has its own builder later; build fresh questions in its place.
    real_build = exam_create.build_for
    monkeypatch.setattr(
        exam_create,
        "build_for",
        lambda session, user_id, spec, seed: real_build(session, user_id, fresh, seed),
    )

    with pytest.raises(DailyLimitError):
        start_exam(db_session, user.clerk_id, fresh, 7, settings, now=NOW)
    started = start_exam(db_session, user.clerk_id, mistakes, 7, settings, now=NOW)

    assert mistakes.charges_limit is False and fresh.charges_limit is True
    assert (started.exam.mode, started.exam.source, started.exam.question_count) == (
        "practice",
        "mistakes",
        10,
    )
    usage = db_session.get(UsageDay, (user.clerk_id, day))
    assert usage is not None and usage.questions == settings.daily_limit
