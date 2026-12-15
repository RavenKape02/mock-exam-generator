# Slice 9: grading and results (2026-12-05)

Recorded in the private shadow repo only (slices 7-rest and 8 were still unrecorded there; slice 9 commits
import their modules: routers/taking.py, services/exam_state.py, records.py, schemas/paper.py, tests/papers.py).

- services/grading.py: `ItemKey`, `GradedItem`, `load_item_keys` (items + question labels + current key),
  `grade_items` (label not among the question's options -> blank; unknown qids ignored; blanks wrong),
  `save_answers` (answers.key = key at grading time).
- services/scores.py: `tally` (per subject, per build-time topic snapshot), `save_scores` (topic results carry user_id).
- services/seen.py: `mark_seen` one INSERT .. ON CONFLICT (last_seen_at = now, times_seen + 1).
- services/submit.py `submit_exam(session, locked exam, SubmitExam)` -> False when already done (idempotent),
  ExamAbandonedError when abandoned; sets status/submitted_at/submit_reason/ms_left (capped at the exam's minutes by
  `recorded_ms_left`, so a huge msLeft is not an INTEGER overflow 500), clears progress.
- routers/results.py (after taking in main.py): POST /exams/{id}/submit (lock, 200 ExamRecord),
  GET /exams/{id} (ExamDetail = ExamRecord + previous ScorePoint; abandoned -> 404),
  GET /exams/{id}/review (409 exam_not_done / exam_abandoned; key = answers.key; explanation null allowed).
- services/records.py `exam_records` (six queries; 2026-12-15, commit 2.12): every ExamRecord carries
  `minutes` (sum of exam_sections.minutes, 0 with no sections), `timedThroughout` (`timed and not
  timer_interrupted`) and `msUsed` (`minutes*60000 - ms_left`, floored at 0; null unless done, timed
  throughout and ms_left recorded; practice is untimed so null too). msUsed is sent on every status.
- services/scoring.py `percent` (half up, like Math.round), `previous_score` (same level/type/subject,
  (submitted_at, id) before; in-progress -> latest done).
- services/review.py `load_review`; schemas/review.py ReviewQuestion(PaperQuestion) + key/explanation.
- routers/insights.py: GET /progress?level= (services/progress_report.py), GET /dashboard?level=
  (services/dashboard.py; inProgress whatever its level, recent 4, fullTrend latest 20 oldest first,
  weakTopics from latestDone). services/topic_totals.py `topic_totals`, `weakest` (share right asc, more
  answers first, then order). schemas/insights.py WeakTopic {subject, topic, name, correct, total, percent}.
- Tests: test_grading (pure), test_submit_api, test_submit_race (committed rows, cleaned up),
  test_results_api, test_review_api, test_progress_report_api, test_dashboard_api;
  tests/results_factory.py `done_exam(session, user, submitted_at, {topic: (correct, total)}, subject=)`.
- Clerk ids in tests must match the users CHECK (letters/digits after `user_`, no extra underscores).
- Migration 0025 (commit 2.14, 2026-12-15): `answers.original_key` CHAR(1) + `answers.regraded_at` (CHECK
  `answers_regraded_check`: both NULL or both set) and `exams.regraded_at` (done exams with a re-graded answer).
  Columns only; `services/regrade.py regrade_question` (2.15) and the loader (2.16) fill them; reviews/records
  expose them in 2.17; item analysis counts `original_key IS NOT NULL` in 5.7.
- Re-grading (commit 2.15): `services/regrade.py regrade_question(conn, qid, new_key, now) -> RegradeResult
  (answers, exams, score_changes)`, Core on a Connection (admin edit passes `session.connection()`; loader in 2.16).
  Caller holds the question FOR UPDATE. Updates every answer whose key differs (in-progress practice rows too),
  moves exam_subject_scores/exam_topic_results by the delta (rows exist only for done exams), locks done exams
  FOR UPDATE by id first, and sets `exams.regraded_at` only on done exams (now while any answer keeps
  original_key, else NULL, so a key put back clears it). Key back to the first key clears original_key/regraded_at.
  `grading.load_item_keys` reads questions FOR SHARE, so a submit and a key fix serialise.
  `admin/question_edit.edit_question` keeps old_key, calls it after the flush, and logs `question.regrade`
  (before {key}, after {key, answers, exams, scoreChanges}) when answers > 0, after the `question.edit` row.
  Tests: test_regrade.py, test_admin_questions_api (regrade end to end), test_submit_race
  `test_a_key_fix_during_a_submit_is_never_lost[fix|submit]` (the submit-first case also waits on the FK
  KEY SHARE lock that inserting answers takes on questions).
- Loader re-grades (commit 2.16): a bank reload that changes an unedited question's key calls
  regrade_question in the load's transaction (edited rows only with `--force-edited`); see `mem:loader`.
  Submits wait on the loader's row locks until it commits, so run it at a quiet hour (--dry-run first).
- Re-grade notes on the wire (commit 2.17): `ReviewItem.originalKey` (answers.original_key; question.key is then
  the corrected answers.key) and `ReviewItem.editedAfter` (`services/review.edited_after`: question.edited_at >
  exam.submitted_at and no original_key), per answer so on the item. `ExamRecord.regraded` = exams.regraded_at is
  set, always sent. Tests that read after an admin PATCH must `db_session.expire_all()` (shared test session,
  expire_on_commit=False, re-grade writes with Core).
