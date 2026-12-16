# Slice 7: building exams (2026-12-05, updated 2026-12-15)

Pipeline (all pure except pool/planner history/exam_create):
- services/pool.py `load_pools(session, user_id, subjects)` -> `SubjectPool(subject, topics, questions)`;
  servable = status active + topic active + (no figure or figures.uploaded_at set). Each `PoolQuestion`
  carries `last_seen_at` (seen_questions) and `blocked` (in the user's in-progress exam).
  Blocked set: `in_progress_question_ids(session, user_id) -> set[str]` is one small query (at most one
  in-progress exam, exams_one_in_progress), run once before the pool query; three queries in all.
  Reuse it rather than an EXISTS per row.
- services/planner.py `topic_history` (done exams only; per-topic window: each topic counts only its
  latest `RECENT_EXAMS = 5` done exams that had it, row_number() over exam_topic_results partitioned by
  topic, ordered submitted_at desc, id desc; so topic drills do not push other topics out),
  `split_counts` (Fractions, Ch 3 formula), `largest_remainder` (ties: higher w, lower sort_order, topic id).
- services/units.py `build_units`: depends_on chains = one unit charged to root topic; orphans dropped.
- services/selection.py `SubjectPicker`: `fill_fresh` (step 7), `cover_shortfall` (step 8, room reset each
  round, `take_any` when no progress), `fill_repeats` (step 9, stalest first, short topics first).
  Passage preference: topic prefers units on passages already in; opening a passage pulls siblings
  into topics with room (owner decision "prefer whole passage groups"). `total` is a running count
  (`_total`, bumped in `take()`, the only place that appends to picked), not a sum over picked.
- services/ordering.py `order_units` (shuffle, passage blocks in bank order).
- services/builder.py `build_subject`, `build_exam(pools, n, history, seed)`, `lay_out` (numbering,
  empty subjects get no section), `section_minutes`.
- services/exam_plan.py `build_for`, `exam_plan`; services/exam_create.py `start_exam` (in-progress 409,
  precheck, build, insert, `charge_questions`, rollback on failure; caller commits).
  Daily limit is checked twice: `used >= daily_limit` before the build (nothing left), then
  `used + len(items) > daily_limit` after lay_out and before the insert, so a short subject that fits
  is allowed even when the requested count would not. `charge_questions` still guards against races.
- Done-exam reads (dashboard, progress_report, scoring previous score) use the partial index
  exams_done_idx (user_id, level_id, submitted_at DESC, id DESC) WHERE status = 'done' (migration 0022).
- services/turnstile.py `verify_turnstile`, `client_ip`; services/usage.py `charge_questions`.
- routers/exams.py: GET /api/exams/plan (perSubject defaults to user.default_count), POST /api/exams.
  `verified_start` dependency (clerk_session -> Turnstile) is declared before CurrentUser, so a failed
  Turnstile check does no DB work. Error codes: turnstile_failed 403, in_progress/daily_limit/no_questions
  409, validation/level_closed 422.
Tests: test_usage_charge (thread race), test_planner_*, test_pool, test_units, test_builder (tests/pools.py
in-memory pools), test_turnstile, test_exam_plan_api, test_exam_create_api.

Study modes (Track 3, 2026-12-15):
- Migration 0027 `exams.mode` 'mock' (default; every older exam) | 'practice', `source` 'fresh' | 'mistakes'
  (practice only), `topic_id` (FK (topic_id, subject_id); fresh one-subject practice only), `from_exam_id`
  (FK exams ON DELETE SET NULL, index exams_from_exam_idx; mistakes only), `answers.checked_at`. CHECKs:
  practice is untimed, per_subject <= 30 and has a source; the topic/from_exam CHECKs include
  `mode = 'practice' AND` because a NULL source would otherwise let a mock through.
- services/scope.py `ExamSpec(scope, per_subject, timed, mode, source, topic, from_exam)`; `charges_limit`
  is False only for a mistakes practice (start_exam wraps both limit checks and charge_questions in it;
  the plan reports `charge` 0). `resolve_from_exam(session, user_id, exam_id, scope) -> (ExamScope, Exam)`:
  own done exam else ScopeError not_found (404); other level / subject not in the exam -> validation 422.
- schemas/exams.py `practice_shape_error(...)` (PRACTICE_COUNTS 10/20/30, no timer, fresh = one subject,
  topic only for fresh, fromExam only for mistakes, nothing practice-only on a mock), used by both the
  `CreateExam` validator and routers/exams.py `spec_or_error(db, user_id, *, level, exam_type, subject,
  per_subject, timed, mode, source, topic, from_exam) -> ExamSpec`, so GET /exams/plan refuses what
  POST /exams would. Plan query params: mode, source, topic, fromExam; a practice with no perSubject
  defaults to min(user.default_count, 30).
- Topic run: `build_subject(..., topic_id=)` filters slots AND questions before build_units (a chain or
  passage sibling from another topic must not leak in); `build_exam` passes it through. A short topic is
  not filled from other topics.
- Mistakes run: services/mistakes.py `mistake_ids` (latest answer per question in DONE exams via
  distinct_on, wrong or blank; through exam_items for the subject; in-progress Check rows ignored),
  `retry_units` (whole-pool units, free, containing a mistake), `build_mistakes` (skips units too big,
  `requested` = taken so short_by 0, targets keep miss rates), `mistake_count` (ProgressReport.mistakes).
  `SubjectBuild.mistakes: int | None`; when set, `repeats` is empty (plan repeats 0, exam_items.is_repeat
  false). ExamPlan.mistakes = sum for a mistakes plan, null otherwise. 409 no_questions text for a mistakes
  run: "There are no mistakes to retry here."
- ExamPlan (3.2): per topic `unseen`; per subject `unseen`, `repeats`, `shortBy`; totals `repeats`,
  `shortBy`, `charge`, `mistakes`. `SubjectBuild.history` gives a topic run's other topics their `missed`.
- ExamRecord: `mode` (always), `source`/`topic` (slug)/`fromExam` (dropped when None); records.`timer_on`
  is False for practice. GET /api/exams takes `mode`. Mocks only: scoring.previous_score (None for
  practice), dashboard latestDone (extra query if the recent 4 are all practice) and fullTrend,
  progress subject trends. Practice still counts in topic totals and weakest.
