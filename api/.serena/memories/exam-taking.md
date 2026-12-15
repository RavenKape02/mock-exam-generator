# Slice 8: taking an exam (written 2026-12-05, updated 2026-12-15)

- schemas/exam_record.py: SubjectScore, TopicScore, ExamRecord (wrap serializer drops `subject` for full exams
  and `answered`/`msLeft` for done ones), ExamList. Field `date: dt.date` (module imports `datetime as dt`
  because a field named `date` shadows the type).
- services/records.py: `exam_records(session, exams, tz)` (4 queries, abandoned exams raise ValueError),
  `exam_record`, `timer_on(exam)` (progress.timerOn wins over exams.timed), `answered_count`, WIRE_STATUS.
  date = Manila day of submitted_at or created_at. msLeft = exams.ms_left only while in progress and timer on.
- services/exam_list.py: keyset on (created_at, id) DESC, opaque base64url cursor (`encode_cursor`/`decode_cursor`,
  CursorError -> 422), `ExamFilter(status db spelling, type, level slug)`; abandoned never listed.
- routers/exams.py: GET /api/exams added (before /exams/plan). routers/taking.py (included after exams in main.py):
  GET /exams/{id}/paper, PUT /exams/{id}/progress (204), DELETE /exams/{id} (204, idempotent on abandoned).
  404 for missing/other user's/non-UUID ids (services/exam_access.py `owned_exam(lock=)` uses FOR UPDATE +
  populate_existing). 409 exam_done / exam_abandoned (services/exam_state.py).
- schemas/paper.py: PaperQuestion has no key/explanation fields; Progress {answers: qid -> A-E|null, flags,
  current, startedSubjects, timerOn (required), msLeft}. services/paper.py `load_paper` (figure only if
  uploaded_at set), `saved_progress` (bad stored shape -> fresh start). services/progress.py `exam_shape`,
  `check_progress` (labels must be the question's own, msLeft <= sum(section minutes)*60000),
  `stored_progress` (nulls dropped, dedupe), `save_progress` (msLeft -> exams.ms_left).
- Tests: tests/papers.py `paper_exam` (hand-laid 5-question exam), test_exam_list_api, test_paper_api
  (walks JSON keys), test_progress_api, test_abandon_api; test_exam_create_api gained Turnstile/level_closed cases.
- Writer (who saved last): `ProgressSave` adds optional `tab`, `seq`, `baseRev`. `services/progress.py` keeps
  `exams.progress["writer"] = {rev, tab, seq}` (server-only, `writer_state(exam) -> WriterState`);
  `check_writer` skips a late older save from the same tab and raises ProgressStaleError (409
  `progress_stale`, routers/taking.py + submit in routers/results.py) when another tab saved after the sender
  loaded its paper. The paper sends `progressRev` (save count) and `progressTab` (2.4, 2026-12-15; null before
  any save) so the page's device copy (web `lib/state/exam-backup.ts startingPoint`) can tell whether it is at
  least as new as the server copy. test_paper_api pins the paper's top-level keys (`PAPER_KEYS`) and
  `test_the_paper_names_the_tab_that_saved_last`.
- Server clock (2.11, migration 0024): services/progress.py `server_ms_left(exam, shape, sent_ms, now) -> ServerClock
  (ms_left, held, over_ms)`: time left never goes up; while the stored progress had the clock running
  (`clock_running` = timerOn and `shape.subject_at[current]` in startedSubjects) and the last save is <= 75 s old,
  the elapsed time less 5 s slack is charged. How far past zero the server's clock is stays in
  `exams.progress["clockOverMs"]` (server-only, dropped by the paper); > 60 s past zero while the page sends
  msLeft > 0 = held. `exams.timer_interrupted` (sticky) is set on timed exams by a save with timerOn false,
  a submit with msLeft null, or held. submit.py uses exam_shape (exam_ms is gone); submits are never refused.
- Practice Check (Track 3, 2026-12-15): POST /exams/{id}/items/{index}/check (routers/taking.py, WriteRateLimit,
  body CheckIn {chosen}) -> schemas/check.py CheckResult {index, chosen, key, correct, explanation}. Order:
  exam_or_404(lock) -> in_progress_or_409 -> services/check.py `check_item(session, exam, index, chosen, now)`:
  NotPracticeError (409 not_practice) for a mock before any query, ItemNotFoundError (404), a repeat Check
  returns the first result whatever the label, NotAnOptionError (422). It grades, inserts the answers row
  with `checked_at`, and marks the question seen. `load_checks(session, exam)` ([] for a mock, no query)
  feeds `Paper.checks`; the server does NOT fold checks into progress.answers (the web makes checks win).
  `is_checked(session, exam, index)` (False for a mock) is the report key rule. `OptionLabel` lives in
  schemas/common.py; `MAX_POSITION` and `item_not_found()` live in routers/taking.py (reports imports them).
- Paper items carry `report: PaperReport | null` {reason, note, reportedAt} from `my_reports_for(...,
  open_only=True)` (an open report from an earlier exam on the same question shows too); no status or
  admin note ever reaches a paper.
- Discard (3.20): delete_exam calls `seen_at_discard(db, exam)` (routers/taking.py) and `mark_seen` only when
  abandon_exam returns True: answered, flagged and the item at `current` (question 0 with no saved
  progress), one query over exam_items that drops ids not in the exam and ids that already have an
  answers row (Check marked them, R13).
- Tests: test_check_api, test_paper_api (checks, PaperItem.report), test_abandon_api (discard marks),
  test_submit_race `practice_race` / `test_a_key_fix_during_a_check_is_never_lost`.
