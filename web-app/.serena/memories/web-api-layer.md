# Web app API layer (slice 13, 2026-12)

All web-app screens now call the FastAPI backend (camelCase JSON, error envelope {code,message,details}).

- `web-app/src/lib/api/*.ts`: typed clients per area: me.ts (me, settings, delete), exams.ts (create/list/discard), taking.ts (paper, saveProgress with keepalive, submitExam), results.ts (getExam, getReview), insights.ts (getProgress by level), admin.ts (overview, questions list/detail/PATCH/DELETE/restore, runs).
- `lib/api/resource.svelte.ts`: `resource(fn)` returns {current, error, loading, retry(), set()}; it re-runs when state read before the first await changes and aborts the old request. Pages guard stale data with `shown = res.current?.id === param ? res.current : undefined`; paging appends via `res.set` only if `res.current === base`.
- Pattern: route `+page.svelte` is a loader (skeleton / `LoadError` with `heading` + notFound / Empty states) that renders a data component in `{#key}`: TakeExam.svelte, ExamResults.svelte, ExamReview.svelte.
- `lib/state/account.svelte.ts` (me, refreshMe, setMe), `lib/state/level.svelte.ts` (studyLevel) + `components/student/LevelSwitch.svelte`.
- TakeExam: 1.5 s debounced autosave, 30 s periodic, keepalive save on hidden/beforeNavigate; submit waits for in-flight save; time-up auto-submits.
- Slice 14 removed the prototype leftovers (mock.ts, questions.ts, figures.ts, preview.ts, prototype.svelte.ts, the skip-to-time-up control, the login admin shortcut, verify-email and forgot-password). Theme state is `lib/state/theme.svelte.ts`.
