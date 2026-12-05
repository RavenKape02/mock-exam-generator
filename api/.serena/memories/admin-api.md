# Slice 10: admin API (2026-12-05)

Recorded in the private shadow repo only (slices 7-8 modules such as schemas/paper.py,
services/exam_access.py, services/records.py and tests/factories.py make_figure are imported but
were still unrecorded there).

- routers/admin/__init__.py: `router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])`
  includes sub-routers overview, questions, runs, labels, users. Add new admin routes to a sub-router
  here; tests/test_admin_access.py reads every /api/admin route from app.openapi() (FastAPI includes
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
  test_admin_users_api, test_admin_access.
- SQLAlchemy 2.1 typing: `Select[A, B]` / `Row[*Cols]` (TypeVarTuple), not `Select[tuple[A, B]]`;
  `dict(session.execute(...))` fails (Result looks like a mapping) - build dicts with a comprehension;
  Row.tuple() is deprecated, unpack rows directly.
