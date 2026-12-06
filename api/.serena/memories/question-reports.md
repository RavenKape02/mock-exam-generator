# Question reports (migration 0019, 2026-12-06)

Students report a question of their own SUBMITTED exam; admins resolve/dismiss.

- models/reports.py `QuestionReport` (table question_reports): reporter_id FK users ON DELETE CASCADE,
  (exam_id, position) composite FK to exam_items ON DELETE CASCADE, question_id FK questions (no cascade),
  reason CHECK (REPORT_REASONS), note <= 500 (NOTE_MAX), status open|resolved|dismissed, resolved_at/by
  required iff closed (CHECK "resolved"), resolution_note <= 1000. Indexes: queue (status, id DESC) to match the queue's id keyset,
  question (question_id, status), unique partial `question_reports_one_open` (reporter_id, question_id)
  WHERE status='open', plus reporter and exam-item indexes for the cascades.
- services/reports.py `save_report` = one INSERT .. ON CONFLICT on the partial index (index_where must be
  `text("status = 'open'")`, a literal: a bound parameter fails inference once psycopg prepares the
  statement) updating reason+note only; keeps first exam item and created_at. `open_reports_for` feeds
  ReviewItem.report (MyReport | null) in services/review.py (uses exam.user_id).
- routers/reports.py POST /api/exams/{id}/items/{index}/report (ReportRateLimit "report" bucket 20, 0.2/s):
  404 not owner / no item, 409 exam_not_done / exam_abandoned, 422 validation. IntegrityError (account
  deleted mid-request: FK to users fails) -> rollback + 404. tests/test_report_races.py covers it, plus two
  reports at once (one open row) and a re-report waiting on an admin close (opens a new row).
- Admin: routers/admin/reports.py GET /admin/reports (status default open, level, reason, cursor, limit;
  id DESC keyset, cursor = base64 id via question_list encode/decode; decode_report_cursor accepts ASCII
  digits only, <= 19), GET /admin/questions/{id}/reports,
  POST /admin/reports/{id}/resolve|dismiss (CloseReport {note?}; 409 report_closed). Audit row on the
  QUESTION target (action report.resolve/report.dismiss, before/after {reportId,status[,note]}) so the
  question page History shows it. close_report also sets note = None (the student's note goes once the
  report is closed; reason/status/dates stay). Overview.openReports. services/admin/reports.py (snippet() = stem
  one line, 160 chars).
- Account deletion: cascade only (routers/me.py unchanged except docstring); closed reports (without the
  note) are kept until the account is deleted (privacy page says so).
- Tests: test_report_api, test_admin_reports_api, test_review_api (report flag), test_me (deletion),
  test_report_races; tests/reports_factory.py (done_paper, done_exam_of, make_report).
