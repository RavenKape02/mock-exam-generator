# Oplan Aral: agent guide

Free college and high school entrance mock exams for Filipino students. This
repo holds the app; the study (paper, question bank) lives in the sibling
`../Paper` repo.

Students pick a **level**: `college` ("College entrance") or `high_school`
("High school entrance"). Use those names everywhere a student or admin reads
them; do not name the real tests (UPCAT, PSHS NCE) in the app. The disclaimer
"not affiliated with UP, PSHS or DOST" stays.

Current stage: **working app**. A FastAPI backend in `api/` serves the JSON API
under `/api` and the built web app from one origin, with Clerk log-in, Postgres,
Turnstile before an exam starts, and figures on Cloudflare R2. Plan:
[docs/BACKEND_PLAN.md](docs/BACKEND_PLAN.md) (the API code wins where they
differ). Deploying: [docs/DEPLOY.md](docs/DEPLOY.md). Product truth:
[PRODUCT.md](PRODUCT.md). Visual system: [DESIGN.md](DESIGN.md).

## Folder map

```
.
├── AGENTS.md, PRODUCT.md, DESIGN.md  # this guide; product truth; visual system (Impeccable)
├── docs/                      # BACKEND_PLAN.md, DEPLOY.md, LEARN_PLAN.md, PROTOTYPE_PLAN.md (history)
├── design/
│   ├── reference/             # PremiumDashboard.jsx: the binding visual reference
│   └── assets/generate.py     # makes every raster with the OpenAI Images API
├── .claude/                   # skills (impeccable, svelte-*, shadcn-svelte), agents
├── .impeccable/surfaces/      # direction contracts per surface
├── api/                       # FastAPI + SQLAlchemy + Alembic (uv); see api/README.md
│   └── src/oplan_api/         # routers/, schemas/, services/, models/, loader/ (bank + figures)
│                              # Learn: services/learn/, routers/learn.py, its own tables
└── web-app/                   # SvelteKit 3 app (bun)
    └── src/
        ├── app.css            # ALL design tokens: colours (light + dark), radius, motion
        ├── app.html           # sets light/dark before first paint; robots noindex
        ├── lib/
        │   ├── api/           # client.ts (fetch + Clerk token), one typed module per area,
        │   │                  # resource.svelte.ts (loading/error/retry), catalog.svelte.ts
        │   ├── auth/          # clerk.ts (headless load for app pages, UI load for log-in)
        │   ├── assets/art/    # generated art (+ .png.json prompt sidecars)
        │   ├── components/
        │   │   ├── ui/        # shadcn-svelte (generated; edit only to fix bugs)
        │   │   ├── shell/     # AppShell, AccountMenu, nav.ts
        │   │   ├── brand/     # Logo, Bloom
        │   │   ├── common/    # Modal, NativeSelect, Segmented, PageHeader, LoadError…
        │   │   ├── data-viz/  # ScoreRing, BarList, TrendChart (hand-made SVG)
        │   │   ├── exam/      # Take exam / review parts (answer sheet, question card…)
        │   │   ├── auth/      # AuthGate (guards), ClerkAuth, AuthHeading
        │   │   ├── marketing/ # landing page sections and their copy (landing/content.ts)
        │   │   ├── student/   # dashboard, history, results parts
        │   │   ├── learn/     # lesson player: kit/ (buttons, panel), steps/ (one per step type), scenes/
        │   │   └── admin/     # admin-only parts
        │   ├── data/          # levels.ts, subjects.ts, topics.ts (catalog fallback), exams.ts
        │   ├── learn/         # step types, grading, today's plan; lessons/ (list + one file per lesson)
        │   ├── motion/        # smooth-scroll.ts (Lenis)
        │   ├── state/         # theme, studied level, account (/me), learn-* (outbox, saved place)
        │   ├── types.ts
        │   └── utils.ts       # cn() + shadcn prop types
        └── routes/
            ├── (marketing)/   # landing "/"
            ├── (auth)/        # log in and sign up (Clerk's screens, split layout)
            ├── (student)/app/ # dashboard, learn, new exam, history, results, review, progress, settings
            ├── (focus)/app/exams/[id]/  # Take exam, no shell
            ├── (focus)/app/learn/play/  # lesson player, no shell
            └── (admin)/admin/ # overview, bank, pool, question detail/edit, runs, reports
```

Put a component in `lib/components/<area>/` once two screens use it; until
then it can live next to its route as `Thing.svelte`.

## Serena (required for code work)

The Serena project for the web app is **`web-app/`**, not the repo root:
`activate_project` with `...\mock-exam-generator\web-app`. Paths in Serena tools
are relative to `web-app/` (e.g. `src/lib/api/client.ts`). Its config
(`web-app/.serena/project.yml`) runs the `svelte` language server, which also
covers TypeScript. For the API, activate `...\mock-exam-generator\api` (Python).
If the first symbol call fails, wait a few seconds: the server may still be
starting.

## Commands

Web app (run in `web-app/`):

| Task | Command |
| --- | --- |
| Dev server (proxies `/api` to port 8000) | `bun run dev` |
| Type check | `bun run check` |
| Lint + format check | `bun run lint` (fix formatting: `bun run format`) |
| Learn checks (grading, plan, outbox, every lesson) | `bun run check:learn` |
| Production build (static, served by the API) | `bun run build` |
| JS size per page (after a build) | `node scripts/page-size.mjs` |
| Svelte docs | `bunx @sveltejs/mcp list-sections`, `bunx @sveltejs/mcp get-documentation "<section>"` |
| Svelte autofixer | `bunx @sveltejs/mcp svelte-autofixer <file.svelte>` |
| Add a shadcn component | `bunx shadcn-svelte@latest add <name> -y -o` |

API (run in `api/`; setup, `.env` and the bank loader are in `api/README.md`):

| Task | Command |
| --- | --- |
| Local Postgres (port 5434) | `docker compose up -d --wait` |
| Migrate | `uv run alembic upgrade head` |
| Run | `uv run uvicorn oplan_api.main:create_app --factory --port 8000` |
| Tests (with the database) | `OPLAN_REQUIRE_DB=1 uv run pytest` |
| Lint | `uv run ruff check .` |

Secrets live in gitignored files (`api/.env`, `web-app/.env.local`, the
repo-root `.env`). Never print them or copy them into tracked files; the GitHub
repo is public.

## SvelteKit 3 rules (changed from v2)

- `$lib` is gone: import with `#lib/...` **and the file extension**, e.g.
  `import { cn } from '#lib/utils.js'`, `import X from '#lib/components/common/X.svelte'`.
- Every internal link goes through `resolve` from `$app/paths`, as a path
  **without** a leading slash: `href={resolve('app/exams/new')}`,
  `` resolve(`app/exams/${id}/results`) `` must be a literal or a template
  literal the types accept. Lint fails otherwise.
- `$app/state` (not stores), `$app/env` (renamed). `goto(...)` options changed.
- Config lives in `vite.config.ts`; there is no `svelte.config.js`.
- Marketing and auth pages are prerendered (`routes/+layout.ts`). The
  `(student)`, `(focus)` and `(admin)` layouts set `ssr = false` and fetch in
  the browser; dynamic `[id]` routes are not prerendered. The adapter writes
  `200.html`, which the API serves for `/app/*` and `/admin/*` deep links.

## Learn

The Learn tab (`/app/learn`) and its player (`/app/learn/play`) run lessons,
Quick 5 and Daily review as one list of small steps. Spec:
[docs/LEARN_PLAN.md](docs/LEARN_PLAN.md).

- **Answers:** Learn sends answers with the questions; mock exams and practice
  papers never do. A question in the student's open exam must never come up in
  Learn.
- **Study data:** Learn never writes exam tables (`exams`, `exam_items`,
  `answers`, `exam_topic_results`, `exam_subject_scores`) and never changes the
  exam builder or the scoring. It has its own tables.
- **Saving:** the phone grades at once, and results go out in the background
  through `lib/state/learn-outbox.ts`, which may send the same answer twice. The
  API must accept a repeat without counting it again.
- **Bundle:** keep Learn files out of the `core` chunk, which every page loads.
  `vite.config.ts` does this by path (`LEARN`). New code in `lib/learn/` or
  `components/learn/` is covered; add any other new Learn file to the pattern,
  unless every page of the app needs it. The Learn tab does not import
  `components/learn/kit/`. Check with `node scripts/page-size.mjs`.
- **Look and motion:** the Learn section of DESIGN.md. Its press-down buttons,
  chalk and shorter times stay inside Learn.

To add a lesson:

1. Add its row to `LESSONS` in `lib/learn/lessons/index.ts`. The id is
   `<level>/<subject>/<topic>/<number-name>`, with the slugs the app uses. The
   number is one digit, so a topic holds at most 9 lessons.
2. Write `lib/learn/lessons/<id>.ts` as
   `export default { … } satisfies Lesson;`. The format is in
   `lib/learn/types.ts`. Use 8 to 12 steps: idea, worked example, then less help
   each time.
3. Use only our own examples, texts and drawings. The repo is public: never copy
   from the question bank or a reviewer book. In Filipino topics, wrap every
   Filipino word in `{ fil: '…' }` and write the instructions in English.
   A `\\frac` shows on one line, as 3/4: put it in brackets next to ×, ÷ or −.
4. Run `bun scripts/check-lessons.mjs` until your file is clean.
5. Have someone else solve it blind: `bun scripts/check-lessons.mjs --blind <id>`
   prints it without answers, and `--compare <id> <answers.json>` lists the
   differences.
6. Do not rename a lesson or step id once it is live: saved answers point to it.

## Rules for every screen

1. **Design source:** `design/reference/PremiumDashboard.jsx` sets layout,
   shapes and motion. **Colours are the "Pisara" palette** (chalkboard green
   `#1F8A5B`, rail `#16352B`, chalk yellow `#F2D06B`); the owner rejected the
   reference's purple, so never use purple. Use tokens from `app.css` (`bg-card`, `text-muted-foreground`,
   `bg-brand-soft`, `text-subject-math`, `shadow-card`, `rounded-[var(--radius-card)]`
   or `.card-surface`). No raw hex in components; no `dark:` colour overrides
   (tokens already switch).
2. **Skills:** follow `.claude/skills/impeccable/reference/craft-floor.md`
   (bans included: no eyebrow/kicker labels above headings, no gradient text,
   no coloured side borders, no identical icon-card grids, no emoji icons),
   `.claude/skills/shadcn-svelte/SKILL.md` rules (gap not space-y, size-*,
   Field for forms, Empty for empty states, data-icon on button icons), and
   `.claude/skills/svelte-core-bestpractices/SKILL.md`. Run the Svelte
   autofixer on every `.svelte` file you write.
3. **Motion:** Tailwind/CSS only. Use the `.reveal` class for entrances (behind
   log-in the card shows at once and what is on it fades in; elsewhere
   `style="--i: n"` staggers it), `animate-grow-x/y`, `animate-fill`,
   `animate-slide-next/prev`, `ease-spring` only for indicators/press,
   `CountUp` for numbers, `@starting-style` for appear transitions. No
   motion libraries, no Svelte `transition:` directives. The lesson player has
   its own set and limits (DESIGN.md, Learn).
4. **Lightweight:** no new npm packages (Lenis is the one approved extra; it
   is already set up in `lib/motion/smooth-scroll.ts`).
   Prefer the zero-library building blocks over bits-ui based shadcn parts:
   `common/Modal.svelte` (native `<dialog>`: centred, a bottom sheet, or
   `variant="full"` for the full-screen figure viewer) instead of
   Dialog/AlertDialog/Sheet, `common/NativeSelect.svelte` instead of Select,
   and the `popover` attribute (see `shell/AccountMenu.svelte`) instead of
   DropdownMenu. bits-ui emits `data-state=…` / `data-orientation=…`, so style
   with `data-[state=open]:`, never bare `data-open:` or `data-checked:`. Icons: one import per icon from
   `@lucide/svelte/icons/<name>`. Images: `<enhanced:img>` for files in
   `src/lib/assets`; question figures come from the API as a `FigureRef` (R2
   URL plus stored size): plain `<img loading="lazy" width height>`.
   Budget ≤ 100 KB JS gzipped per page.
5. **Responsive:** design at 360px first. Check 320, 360, 402 (iPhone 17),
   844×390 (phone sideways), 820 and 1180 (iPad), 1366×768, 1920. No
   sideways scroll at 320. Tap targets ≥ 44px (answer options ≥ 48px),
   inputs ≥ 1rem (16px) text, `dvh` and safe-area insets. Font sizes in rem,
   never px (`text-xs`, `text-[0.9375rem]`, not `text-[13px]`; lint rejects px),
   so text follows the phone's text size. Tables become stacked cards on phones.
   Dialogs slide up from the bottom on phones, except the full-screen figure
   viewer (`exam/FigureZoom.svelte`), which opens in place.
6. **Copy:** plain English, sentence case, buttons name their action. Never
   invent testimonials, user counts, pass rates or affiliations. No UP,
   PSHS or DOST logos. Name levels, not the real tests.
7. **Data:** every screen gets its data from `lib/api` (no mock data); lesson
   content is the one exception, in `lib/learn/lessons/`. Each
   fetch has a loading state (a skeleton that mirrors the final layout, never
   a bare "Loading..."), an empty state, an error state with a retry, and a
   not-found state where an id is involved. Read the wire format from the API's
   `routers/` and `schemas/`.
8. **Accessibility:** WCAG 2.2 AA. Target Lighthouse ≥ 90 (accessibility,
   performance, best practices), axe-core 0 violations and Pa11y 0 errors at
   375px and 1280px, light and dark.
9. Before you finish: `bun run check`, `bun run lint`, `bun run check:learn`,
   `bun run build` all pass (and `OPLAN_REQUIRE_DB=1 uv run pytest` plus `uv run ruff check .` in
   `api/` when the API changed).
