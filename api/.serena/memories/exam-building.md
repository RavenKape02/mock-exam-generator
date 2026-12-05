# Slice 7: building exams (2026-12-05)

Pipeline (all pure except pool/planner history/exam_create):
- services/pool.py `load_pools(session, user_id, subjects)` -> `SubjectPool(subject, topics, questions)`;
  servable = status active + topic active + (no figure or figures.uploaded_at set). Each `PoolQuestion`
  carries `last_seen_at` (seen_questions) and `blocked` (in another in-progress exam).
- services/planner.py `topic_history` (done exams only), `split_counts` (Fractions, Ch 3 formula),
  `largest_remainder` (ties: higher w, lower sort_order, topic id).
- services/units.py `build_units`: depends_on chains = one unit charged to root topic; orphans dropped.
- services/selection.py `SubjectPicker`: `fill_fresh` (step 7), `cover_shortfall` (step 8, room reset each
  round, `take_any` when no progress), `fill_repeats` (step 9, stalest first, short topics first).
  Passage preference: topic prefers units on passages already in; opening a passage pulls siblings
  into topics with room (owner decision "prefer whole passage groups").
- services/ordering.py `order_units` (shuffle, passage blocks in bank order).
- services/builder.py `build_subject`, `build_exam(pools, n, history, seed)`, `lay_out` (numbering,
  empty subjects get no section), `section_minutes`.
- services/exam_plan.py `build_for`, `exam_plan`; services/exam_create.py `start_exam` (in-progress 409,
  precheck, build, insert, `charge_questions`, rollback on failure; caller commits).
- services/turnstile.py `verify_turnstile`, `client_ip`; services/usage.py `charge_questions`.
- routers/exams.py: GET /api/exams/plan (perSubject defaults to user.default_count), POST /api/exams.
  `verified_start` dependency (clerk_session -> Turnstile) is declared before CurrentUser, so a failed
  Turnstile check does no DB work. Error codes: turnstile_failed 403, in_progress/daily_limit/no_questions
  409, validation/level_closed 422.
Tests: test_usage_charge (thread race), test_planner_*, test_pool, test_units, test_builder (tests/pools.py
in-memory pools), test_turnstile, test_exam_plan_api, test_exam_create_api.
