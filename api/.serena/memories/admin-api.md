# Slice 10: admin API (2026-12-05)

Recorded in the private shadow repo only (slices 7-8 modules such as schemas/paper.py,
services/exam_access.py, services/records.py and tests/factories.py make_figure are imported but
were still unrecorded there).

- routers/admin/__init__.py: `router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])`
  includes sub-routers overview, questions, runs, labels, users, reports, study. Add new admin
  routes to a sub-router here; tests/test_admin_access.py reads every /api/admin route from app.openapi() (FastAPI includes
  routers lazily, app.routes holds `_IncludedRouter`s) and checks 401/403; its EXPECTED set must be
  updated with each new route. Routes that need the actor take `AdminUser` (cached, no second upsert).
- schemas/admin/: runs.py (RunSummary, RunTopicRow, Run, RunList, RunDetail with
  `disagreementQuestions`, not `disagreements`, which is the count), overview.py, questions.py
  (AdminQuestion drops pool-only keys for bank rows via model_serializer; AdminQuestionDetail adds
  passage/usedInExams/check/auditLog; QuestionEdit, RemoveQuestion; HumanLabel Literal kept equal to
  models.generation.HUMAN_LABELS by a test), audit.py, labels.py, users.py, exams.py (AdminExam,
  record null when abandoned).
- services/admin/: question_view.py (`admin_question_select` one query with outer joins to figure,
  generation item, fallback; `to_admin_question`; `load_admin_questions(ids)`), question_list.py
  (QuestionFilter, opaque base64url cursor = last id, total via subquery count, LIKE escaping),
  question_detail.py, question_edit.py (`locked_question` FOR UPDATE, no-op when unchanged, changed key
  -> key_source 'fixed', edited_at set), question_remove.py (restore uses the latest question.remove
  audit `before.status`, fallback flagged/inactive/active), audit.py (`write_audit`, `audit_entries`),
  runs.py (summaries, `runs_done`, `latest_run`), run_pages.py (rows, disagreement ids, list, detail),
  labels.py (`parse_item_id`, agreed -> ItemAgreedError 422 `item_agreed`, humanAnswer must be an
  option), users.py, exam_lookup.py, overview.py (admins left out of studentStats; examsThisWeek =
  last 7 days; activeToday = since Manila midnight).
- Admin figures are shown even if `uploaded_at` is NULL (students never get those questions).
- Tests: tests/admin_factory.py (ADMIN_ID, STUDENT_ID, make_run, make_generated, make_fallback,
  make_bank_fill), test_admin_overview_api, test_admin_questions_api, test_admin_runs_api,
  test_admin_users_api, test_admin_reports_api, test_admin_study_api, test_admin_access.

## Track 5: admin content and study numbers (2026-12-15)

Answer statistics rule (R11/R12): count only exams with `status = 'done'` (a practice Check writes
answer rows before submit, so in-progress or abandoned exams hold rows that are not final) and always
leave out `settings.admin_clerk_ids`. Say in the docstring whether practice counts.

- Explanations: `QuestionFilter.explanation` (True has one, False missing; `?explanation=` on GET
  /admin/questions). A blank explanation is saved as NULL, so NULL means missing. GET /admin/questions
  also takes `after` (a plain question id, max 100, for the edit page's "Save and next" queue); the
  router calls the start id `start`; sending `cursor` and `after` together is 422. Overview has
  `explainedCounts` (bank_where() & explanation IS NOT NULL, same LevelCounts shape as bankCounts).
- `question_list.like_pattern` is public now (users.py reuses it for the Clerk id search).
- Item analysis: services/admin/item_analysis.py `answer_stats(session, question, admin_ids)` ->
  AnswerStats {total, blank, right, percentRight (null when total 0), options: OptionCount{label,count}[],
  regraded} on AdminQuestionDetail.answerStats. Both modes count (done exams only); test accounts count.
  Groups by (chosen, original_key IS NOT NULL); `right` compares picks with today's key in Python;
  `regraded` = answers with original_key set (see `mem:grading-results` for re-grading). `options` lists
  every current option plus any label picked before an edit removed it, so options + blank = total.
  `load_question_detail(session, id, figures_base_url, admin_ids)`: read_question is the only caller.
- Users (services/admin/users.py): GET /admin/users -> AdminUserPage {items, total, nextCursor}
  (AdminUserList is gone); `UserFilter(test, q)` (q = part of the Clerk id, ILIKE, max 64; spaces only
  ignored). Keyset on (created_at, clerk_id) DESC, served by `users_created_idx` (0023); cursor =
  base64url "created_at iso|clerk_id" via encode_user_cursor/decode_user_cursor, UserCursorError ->
  422 "That page link is not valid." (naive date or empty id also rejected). AdminUserRow has `isAdmin`
  (`clerk_id in admin_ids`; admins are listed); `list_users` and `user_row` take admin_ids, so PATCH
  /users/{id} needs AppSettings too. examCount = done exams of both modes (correlated subquery).
- New user routes: GET /admin/users/{clerk_id} (AdminUserRow, 404 "We could not find that account.")
  and GET /admin/users/{clerk_id}/exams (the student's ExamList shape via services/exam_list.list_exams
  + records.exam_records; in-progress and done, both modes, never abandoned; 404 checked before the
  cursor is decoded; cursor max 200, limit 1-50 default 20).
- exam_lookup: AdminExamItem has `snippet` (services/text.snippet of the stem, joined to Question).
- Study numbers: GET /admin/study?accounts=students|test (StudyAccounts Literal, default students,
  other values 422). routers/admin/study.py, services/admin/study.py `load_study(session, settings,
  accounts, now)`, schemas/admin/study.py (Study, StudyWeek, RepeatRate, ScoreChange). Group = current
  is_test_account flag, admins always left out (even if also test accounts). 12 Manila weeks (Monday
  start), oldest first, built in Python from local_day(now, tz) with 0 for empty weeks; SQL buckets with
  `date_trunc('week', timezone(tz.key, col))::date` inside a subquery. signUps by users.created_at,
  examsStarted/activeStudents by exams.created_at (discarded included), examsDone by submitted_at.
  Weekly totals and repeat rate count mock and practice; repeat.percent null with no done exams.
  scoreChange uses only done mock full exams: exact numeric percent per exam, first_value/last_value per
  (user, level) ordered by (submitted_at, id), `round(avg, 1)` in Postgres; every level listed;
  averageChange null below MIN_STUDENTS = 5. A test that checks one week (weeks[-1]) builds every
  timestamp from one `now` and calls `load_study(..., now)` directly (the API reads its own clock);
  tests through the API check only 12-week sums, which do not depend on the week boundary.
- SQLAlchemy 2.1 typing: `Select[A, B]` / `Row[*Cols]` (TypeVarTuple), not `Select[tuple[A, B]]`;
  `dict(session.execute(...))` fails (Result looks like a mapping) - build dicts with a comprehension;
  Row.tuple() is deprecated, unpack rows directly.
