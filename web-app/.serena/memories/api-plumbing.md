# Frontend API plumbing (slice 12, 2026-12-05)

- Levels: `ExamLevel = 'college' | 'high_school'` (types.ts); labels in `lib/data/levels.ts` (LEVELS name/short, LEVEL_ORDER). `exam` field became `level` on ExamRecord/AdminQuestion/Run. Mock `EXAM_SUBJECTS` -> `LEVEL_SUBJECTS`.
- Topics: `topicsFor(level, subject)`, `topicName(level, subject, slug)`, `topicSplit(level, subject, n, exam)`. topics.ts reads the in-memory catalog (`lib/api/catalog.svelte.ts`, `loadCatalog()`, `catalog.current` $state.raw) and falls back to built-in college topics.
- Wire types (plan 8.1): FigureRef, PaperQuestion, Question extends PaperQuestion, Usage, QuestionCount, ExamRecord with questionCount/createdAt/submittedAt/msLeft. Dates format in Asia/Manila.
- `lib/api/client.ts`: `api<T>(path, {method, body, query, auth, keepalive, signal})`, base `VITE_API_URL || '/api'`, fresh Clerk token per call, 401 -> `sendToLogin()` (lib/auth/login.ts, full page load with ?redirect_url), throws `ApiError {status, code, message, details}`, 204 -> undefined.
- `lib/api/public-config.ts`: `getPublicConfig()`, `getTurnstileSiteKey()`; dev falls back to VITE_CLERK_PUBLISHABLE_KEY / VITE_TURNSTILE_SITE_KEY. `lib/api/me.ts`: `getMe()`.
- Clerk (`lib/auth/clerk.ts`): `getClerk()` headless (app/admin), `getClerkUI()` with prebuilt screens (login/signup; reloads the page if a headless instance already exists). Key comes from public config.
- Guards: `lib/components/auth/AuthGate.svelte` (skeleton / 403 / error states) in (student), (admin) [admin prop], (focus) layouts. Those layouts have `ssr = false`; [id] routes `prerender = false` (no entries). Adapter fallback `200.html`. Vite proxies /api to localhost:8000 (dev and preview).
- QuestionStem renders `figure.url` with stored width/height; `priority` prop (take exam) = eager + fetchpriority high. Mock figures go through `sampleFigure()` in data/figures.ts.
