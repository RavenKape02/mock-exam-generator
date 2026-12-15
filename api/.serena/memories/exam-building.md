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
