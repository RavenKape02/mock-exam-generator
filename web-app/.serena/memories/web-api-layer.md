# Web app API layer (slice 13, 2026-12)

All web-app screens now call the FastAPI backend (camelCase JSON, error envelope {code,message,details}).

- `web-app/src/lib/api/*.ts`: typed clients per area: me.ts (me, settings, delete), exams.ts (create/list/discard), taking.ts (paper, saveProgress with keepalive, submitExam), results.ts (getExam, getReview), insights.ts (getProgress by level), admin.ts (overview, questions list/detail/PATCH/DELETE/restore, runs).
- `lib/api/resource.svelte.ts`: `resource(fn)` returns {current, error, loading, retry(), set()}; it re-runs when state read before the first await changes and aborts the old request. Pages guard stale data with `shown = res.current?.id === param ? res.current : undefined`; paging appends via `res.set` only if `res.current === base`.
- Pattern: route `+page.svelte` is a loader (skeleton / `LoadError` with `heading` + notFound / Empty states) that renders a data component in `{#key}`: TakeExam.svelte, ExamResults.svelte, ExamReview.svelte.
- `lib/state/account.svelte.ts` (me, refreshMe, setMe), `lib/state/level.svelte.ts` (studyLevel) + `components/student/LevelSwitch.svelte`.
- TakeExam: saves from event handlers via `changed()` (no autosave effect), 1.5 s debounce, 30 s periodic, keepalive save on hidden/pagehide/beforeNavigate, at once on `online`; submit waits for in-flight save; time-up auto-submits and retries with backoff while offline. Device copy in `lib/state/exam-backup.ts` (see `mem:exam-screens`).
- `client.ts` `api(path, {onSignedOut: 'login' | 'throw'})`: default 'login' sends to the log-in page with no Clerk session; 'throw' throws ApiError `unauthenticated` (taking.ts `saveProgress`/`submitExam` use it so an exam page keeps its answers). A second 401 with no fresh token is treated as signed out too; a 401 on a fresh token stays `session_rejected`. Offline, a missing token or a failed Clerk token call is ApiError(0, network).
- taking.ts `Paper.progressRev` / `progressTab` (who saved last; `startingPoint` merges with them). exams.ts `abandonExam` also clears the device copy.
- results.ts `ReviewItem.originalKey` / `editedAfter`, `ReviewItem.report` (latest report, open first); types.ts `ExamRecord.minutes`, `msUsed`, `timedThroughout`, `regraded` (always sent).
- reports.ts `listMyReports(signal)` -> GET /api/me/reports (`MyReportRow`); `MyReport.status/closedAt/resolutionNote`. See `mem:screens/question-reports`.
- Study modes (Track 3, 2026-12-15):
  - types.ts `ExamRecord.mode` (always), `source?`, `topic?` (slug), `fromExam?`; exams.ts `ExamChoice` gains mode/source/topic/fromExam (sent on the plan GET and the POST), `ExamQuery.mode` (History filter), `PRACTICE_COUNTS` / `PracticeCount`. `ExamPlan`: PlanTopic.unseen; PlanSubject.unseen/repeats/shortBy; totals repeats, shortBy, charge (0 for mistakes), `mistakes: number | null`.
  - taking.ts: `Paper.checks: CheckResult[]` ({index, chosen, key, correct, explanation}), `checkAnswer(id, index, chosen)` (POST …/items/{index}/check; 409 exam_done / exam_abandoned / not_practice, 422 bad label, 404), `PaperItem.report: PaperReport | null` ({reason, note, reportedAt}), `Submission.flags?` (send it always; [] = none).
  - results.ts `ReviewItem.flagged`, `ReviewItem.saved`; insights.ts `ProgressReport.mistakes`, `ProgressReport.saved`.
  - saved.ts: `saveItem` (PUT …/items/{index}/saved -> {savedAt}), `unsaveItem` (DELETE, 204), `listSaved({level, subject, limit, cursor}, signal)` -> {items: SavedQuestion, nextCursor}. 409 exam_not_done / exam_abandoned, 404.
  - reports.ts `reportItem(examId, index, input, options?)` takes `onSignedOut`; during an exam a 422 means the key reason before the key was seen; 409 is only exam_abandoned.
- Slice 14 removed the prototype leftovers (mock.ts, questions.ts, figures.ts, preview.ts, prototype.svelte.ts, the skip-to-time-up control, the login admin shortcut, verify-email and forgot-password). Theme state is `lib/state/theme.svelte.ts`.
