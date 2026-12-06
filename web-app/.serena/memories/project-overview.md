# Oplan Aral web-app: overview (updated 2026-12, slice 14)

Free college and high school entrance mock exam app (levels `college` / `high_school`, labels "College entrance" /
"High school entrance"; never name UPCAT or PSHS NCE in the UI). SvelteKit 3 + Svelte 5 runes, Tailwind v4,
shadcn-svelte (bits-ui 2.20), bun, adapter-static. Backend: FastAPI in `../api` serves `/api` and the built pages
(200.html fallback). Repo guide: `../AGENTS.md`. Plan: `../docs/BACKEND_PLAN.md`.

## Key facts

- Imports use `#lib/...js` (package.json `imports`), not `$lib`. Links: `resolve('app/...')` (no leading slash).
- Routes: `(marketing)` landing, `(auth)` log in / sign up (Clerk UI), `(student)/app/*` inside AppShell,
  `(focus)/app/exams/[id]` take-exam (no shell), `(admin)/admin/*` inside AppShell. Per-user layouts: `ssr = false`.
- Data: everything comes from `lib/api/*` (see memory web-api-layer). Static helpers: `lib/data/levels.ts`,
  `subjects.ts` (SUBJECTS with colours, LEVEL_SUBJECTS, QUESTION_COUNTS), `topics.ts` (catalog, college fallback),
  `exams.ts` (examScore, examTitle, weakTopics). State: `lib/state/theme.svelte.ts`, `level.svelte.ts`,
  `account.svelte.ts`. No mock data remains.
- Search engines: `<meta name="robots" content="noindex, nofollow">` in app.html, X-Robots-Tag from the API,
  robots.txt only disallows /api/. The Cloudflare Workers config (wrangler.toml, _headers, deploy script) is gone.
- Palette "Pisara" (owner choice): green #1F8A5B, rail #16352B, chalk yellow #F2D06B; tokens only in `src/app.css`. No purple.
- Lightweight rule (<=100 KB JS gz/page): use `common/Modal.svelte` (native <dialog>), `common/NativeSelect.svelte`,
  native `popover` menus (`shell/AccountMenu.svelte`, `exam/ExamTimer.svelte`) instead of bits-ui dialog/select/menu.
  bits-ui emits data-state/data-orientation: style with `data-[state=checked]:` etc., never `data-checked:`.
- Motion: Tailwind keyframes in app.css (`animate-reveal`, `animate-fill`, grow-x/y, slide), CSS count-up `.count`,
  `@starting-style`. Lenis smooth scroll: `lib/motion/smooth-scroll.ts` (window in root layout; AppShell main panel
  from 768px; resets main scroll on navigation).
- Art: `lib/assets/art/*.png` (+ `.png.json` prompts) from `../design/assets/generate.py` (OpenAI images, key in
  ../Paper/codebase/.env, explicit base_url). Bloom = raster (`brand/Bloom.svelte`).
- Checks: `bun run check`, `bun run lint`, `bun run build`; svelte autofixer `bunx @sveltejs/mcp svelte-autofixer <file>`.

See also memories: exam-screens, student-screens, admin-screens, screens/public-landing-and-auth.
