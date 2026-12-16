"""Study numbers for the admin overview: weekly totals, repeat rate and score change."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel

# "students": accounts that are neither admins nor test accounts. "test": test accounts only.
StudyAccounts = Literal["students", "test"]


class StudyWeek(ApiModel):
    """Totals for one Manila week (Monday to Sunday).

    ``examsStarted`` counts exams created that week, discarded ones included;
    ``examsDone`` exams submitted that week; ``activeStudents`` the distinct
    accounts that started an exam that week. Mock and practice both count.
    """

    week_start: dt.date
    sign_ups: int
    exams_started: int
    exams_done: int
    active_students: int


class RepeatRate(ApiModel):
    """``students`` have at least one done exam (either mode); ``repeaters`` at least two.

    ``percent`` is ``repeaters`` of ``students`` as a whole percent, null when no
    student has finished an exam.
    """

    students: int
    repeaters: int
    percent: int | None


class ScoreChange(ApiModel):
    """First to latest full mock exam at one level.

    ``students`` counts accounts with at least two done full mock exams at the
    level. ``averageChange`` is the mean of latest minus first score, in
    percentage points to one decimal, and null below five students so a tiny
    sample never reads as a trend. ``improved`` counts accounts whose score went up.
    """

    level: ExamLevel
    students: int
    average_change: float | None
    improved: int


class Study(ApiModel):
    """Study numbers for one group of accounts. Admins are never counted.

    ``weeks`` holds the last 12 Manila weeks, oldest first, the current week last.
    """

    accounts: StudyAccounts
    weeks: list[StudyWeek]
    repeat: RepeatRate
    score_change: list[ScoreChange]
