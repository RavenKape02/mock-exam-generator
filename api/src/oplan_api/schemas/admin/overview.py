"""The admin overview page."""

from __future__ import annotations

from oplan_api.schemas.admin.runs import RunSummary
from oplan_api.schemas.base import ApiModel

# level slug -> subject slug -> questions
LevelCounts = dict[str, dict[str, int]]


class StudentStats(ApiModel):
    """Account and activity counts. Admin accounts are left out of all four.

    ``signUps`` counts student accounts that are not RQ3 test accounts,
    ``testAccounts`` the test accounts, ``examsThisWeek`` the exams started in
    the last seven days and ``activeToday`` the accounts seen since Manila
    midnight (test accounts included in those two).
    """

    sign_ups: int
    test_accounts: int
    exams_this_week: int
    active_today: int


class Overview(ApiModel):
    """Bank and ready-pool sizes, student numbers and run progress.

    ``bankCounts`` counts active bank questions; ``poolCounts`` the ready pool
    (active generated questions plus active bank questions recorded as
    fallbacks). ``explainedCounts`` counts the active bank questions that have
    an explanation. All three list every subject of every level, with 0 when
    empty.
    ``runsDone`` counts finished runs that count for the experiment.
    ``openReports`` counts students' question reports nobody has closed yet.
    """

    bank_counts: LevelCounts
    explained_counts: LevelCounts
    pool_counts: LevelCounts
    student_stats: StudentStats
    runs_planned: int
    runs_done: int
    latest_run: RunSummary | None
    open_reports: int
