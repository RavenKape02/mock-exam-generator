# Backend plan

Status: plan, written 2026-12-05, and now built. Where this plan and the code differ, the code wins. Deploying: [DEPLOY.md](DEPLOY.md).

This is the plan for the Oplan Aral backend: a FastAPI app in `api/`, next to `web-app/`. It covers the architecture, the database, how exams are built and graded, every endpoint, auth, the bank loader, the switch from mock data, deployment, testing, and an ordered list of small commits.

Sources: Ch 3 of the SP paper (it wins over `SP_PLAN.md` wherever the two disagree), the prototype in `web-app/`, and a profile of the question bank. Where the paper says nothing, this plan makes a decision and marks it **Decision**. Open questions for the owner are at the end.

---

## 1. Fixed decisions (not revisited here)

- FastAPI (Python) in `api/`.
- One Heroku app, `oplanaral` (US), serves the API **and** the built SvelteKit pages from one origin.
- Heroku Postgres Essential-0 in production (`DATABASE_URL`). Postgres in Docker (docker compose) for local dev.
- Clerk for auth. The frontend already uses clerk-js (app "Oplan Aral"). The backend checks Clerk session JWTs.
- Cloudflare Turnstile before an exam starts. The server confirms each token with `siteverify`.
- Figures live in the R2 bucket `oplan-aral-figures` and are served from `https://figures.oplanaral.tech`. Uploads go through the wrangler CLI (no R2 S3 keys exist).
- Domain `oplanaral.tech` is on Cloudflare.
- The app is **generalized**: levels `college` and `high_school` replace UPCAT and PSHS NCE.
- The question bank stays **outside this public repo** (`../Paper/Question Bank`). The loader reads it from a configurable path. No bank JSON or figure file is ever committed here.
- No LLM is called while a student is online. Only the offline batch pipeline calls LLMs (Ch 3, "Pipeline Flow").

---

## 2. Architecture

```
Browser (SvelteKit static build, clerk-js, Turnstile widget)
   |  same origin: https://oplanaral.tech
   |  /api/*  -> JSON, Authorization: Bearer <Clerk session JWT>
   |  /*      -> static pages from the SvelteKit build
   v
Heroku Basic dyno: uvicorn + FastAPI (one process, 2 workers)
   |-- checks Clerk JWTs against Clerk's JWKS (cached)
   |-- checks Turnstile tokens with Cloudflare siteverify
   |-- builds exams, grades them, saves results (one transaction each)
   |-- serves web-app/build with an SPA fallback for /app/* and /admin/*
   v
Heroku Postgres Essential-0 (bank, ready pool, exams, answers, scores, runs)

Figures: R2 bucket -> https://figures.oplanaral.tech -> browser (never through the dyno)

Owner's laptop (offline):
   bank loader  --(reads ../Paper/Question Bank)--> Postgres (local or Heroku)
                --(wrangler r2 object put --remote)--> R2
   batch pipeline (later) --> Postgres (runs, generated questions, fallbacks)
```

Notes:

- **One origin.** The API sits under `/api`, so the browser never makes a cross-origin call in production and CORS is off there. In local dev, Vite proxies `/api` to `localhost:8000`, so dev is same-origin too. CORS for `http://localhost:5173` stays as a fallback.
- **No Redis, no worker dyno.** That keeps the bill at $12 of the $13 Student Pack credit. The daily limit and any rate limits live in Postgres.
- **Sync SQLAlchemy.** Endpoints are plain `def` functions that run in FastAPI's thread pool, using SQLAlchemy 2.0 with psycopg 3. At this traffic level async adds complexity without benefit, and sync code is easier to test.
- **Python 3.14** everywhere. Locally that's 3.14.4. On Heroku the app runs in a `python:3.14-slim` container (section 13), so Heroku's buildpack Python list does not limit us.

---

## 3. `api/` folder layout

```
api/
  pyproject.toml            # uv project, deps, ruff and pytest config, console scripts
  uv.lock
  .python-version           # 3.14
  .env.example              # variable names only, no values
  README.md
  alembic.ini
  compose.yaml              # Postgres 17 for dev and tests
  docker/initdb/01-test-db.sql   # creates the oplan_test database
  migrations/
    env.py
    script.py.mako
    versions/0001_levels_subjects.py ... 0016_audit_log.py
  src/oplan_api/
    __init__.py
    main.py                 # create_app(): routers, middleware, static mount
    config.py               # Settings (pydantic-settings)
    db.py                   # engine, SessionLocal, get_db dependency, URL normalizing
    errors.py               # AppError and the JSON error envelope
    static.py               # serves web-app/build with the SPA fallback
    models/                 # SQLAlchemy ORM, one module per area
      catalog.py            # Level, Subject, Topic, Source, Section
      bank.py               # Figure, Passage, Question
      users.py              # User, UsageDay
      exams.py              # Exam, ExamSection, ExamItem, Answer
      results.py            # ExamSubjectScore, ExamTopicResult, SeenQuestion
      generation.py         # GenerationRun, GenerationItem, Fallback, RunBankItem
      audit.py              # AuditLog
    schemas/                # Pydantic v2 models, camelCase on the wire
      base.py               # ApiModel (alias_generator=to_camel, populate_by_name)
      common.py             # FigureRef, Option, Passage, ErrorBody
      catalog.py  me.py  exams.py  admin.py
    auth/
      clerk.py              # issuer from publishable key, JWKS cache, verify_token()
      deps.py               # current_user, require_admin
    services/
      timeutil.py           # Manila day, next reset
      usage.py              # read and charge the daily limit
      turnstile.py          # siteverify client
      planner.py            # miss rates, weak-topic split, largest remainder
      builder.py            # units, selection, shortfall, fallback, ordering
      grading.py            # grade, scores, topic results, seen
      records.py            # ExamRecord assembly
      figures.py            # figure URL from r2_key
      clerk_admin.py        # Clerk Backend API: delete user
    routers/
      health.py  public.py  me.py  exams.py
      admin/ overview.py  questions.py  runs.py  users.py  exams.py
    loader/                 # offline bank loader (console script: oplan-load)
      __main__.py  manifest.py  read_college.py  read_hs.py
      normalize.py  validate.py  upsert.py  images.py  r2.py  report.py
  tests/
    conftest.py  factories.py  tokens.py
    test_health.py  test_auth.py  test_me.py  test_catalog.py
    test_planner.py  test_builder.py  test_usage.py  test_turnstile.py
    test_exams_api.py  test_grading.py  test_results_api.py
    test_admin_*.py  test_loader_*.py  test_static.py  test_migrations.py
```

Repo-root files added for deployment: `Dockerfile`, `.dockerignore`, `heroku.yml`.

---

## 4. Configuration (environment variable names only)

The API reads environment variables. In dev it also reads `../.env` (the repo-root file that already holds the Turnstile keys) and then `api/.env`. Both are gitignored (`.env`, `.env.*`). `api/.env.example` lists the names with no values.

| Name | Used by | Notes |
|---|---|---|
| `APP_ENV` | API | `development`, `test`, `production` |
| `LOG_LEVEL` | API | default `info` |
| `PORT` | API | set by Heroku |
| `WEB_CONCURRENCY` | API | uvicorn workers, default 2 (Basic dyno, 512 MB) |
| `DATABASE_URL` | API, Alembic, loader | Heroku gives a `postgres://` URL. `db.py` rewrites the scheme to `postgresql+psycopg://` and adds `sslmode=require` in production |
| `DB_POOL_SIZE`, `DB_MAX_OVERFLOW` | API | default 3 and 2 per worker (10 for 2 workers). Essential-0 allows 20 connections; leave room for release, loader and psql |
| `TEST_DATABASE_URL` | tests | the `oplan_test` database in the compose Postgres |
| `STATIC_DIR` | API | path to the SvelteKit build, absolute or relative to `api/`. Default `../web-app/build`; when the folder does not exist no pages are served (in dev Vite serves them) |
| `CORS_ORIGINS` | API | dev only, default `http://localhost:5173` |
| `CLERK_PUBLISHABLE_KEY` | API | the issuer is derived from it; also written into every served page (and returned by `/api/public-config`) |
| `CLERK_SECRET_KEY` | API | only for Clerk Backend API calls (deleting a user). Today it sits in `web-app/.env.local`; move it to `api/.env` |
| `CLERK_ISSUER` | API | optional override of the derived issuer |
| `CLERK_AUTHORIZED_PARTIES` | API | comma list: `https://oplanaral.tech,https://www.oplanaral.tech,http://localhost:5173,http://localhost:8000` |
| `CLERK_JWT_LEEWAY_SECONDS` | API | default 5 |
| `TURNSTILE_SITE_KEY` | API | written into every served page (and returned by `/api/public-config`) |
| Turnstile secret key | API | same variable name as in the repo-root `.env` (the `..._SECRET_KEY` next to `TURNSTILE_SITE_KEY`) |
| `TURNSTILE_ALLOWED_HOSTNAMES` | API | comma list: `oplanaral.tech,www.oplanaral.tech,localhost` |
| `FIGURES_BASE_URL` | API, loader | `https://figures.oplanaral.tech` |
| `ADMIN_CLERK_IDS` | API | comma list of Clerk user ids with admin access |
| `DAILY_LIMIT` | API | default 1200 |
| `MINUTES_PER_QUESTION` | API | default 1.0 |
| `TIMEZONE` | API | default `Asia/Manila` |
| `RUNS_PLANNED` | API | default 100 |
| `BANK_DIR` | loader | absolute path to `Paper/Question Bank` |
| `R2_BUCKET` | loader | default `oplan-aral-figures` |
| `WRANGLER_BIN` | loader | optional; default is `wrangler` on PATH, else `bunx wrangler` |

Frontend (`web-app`):

| Name | Notes |
|---|---|
| `VITE_API_URL` | default `/api` (same origin). Only set when pointing dev at another API |
| `VITE_CLERK_PUBLISHABLE_KEY` | dev fallback only. In production the key comes from the page the API serves, so the Docker build needs no keys |

**Decision: runtime public config.** The Clerk publishable key and the Turnstile site key are public, but the repo rules forbid committing key strings, and Heroku container builds cannot read config vars at build time. So the server writes them into every page it serves, as an inline `<script type="application/json" id="oplan-public-config">` data block that the app reads before it starts Clerk (no round trip first), and the same image works in every environment. `GET /api/public-config` returns the same JSON for pages without the block (the Vite dev server's). Pages that load Clerk also get a preconnect to Clerk's Frontend API and a preload of the pinned clerk-js (plus the sign-in screens on the log-in pages), from the paths the build writes to `clerk-scripts.json`.

---

## 5. Database schema

Postgres 17 (Heroku's current default; the compose file pins the same major). All timestamps are `timestamptz`. IDs from the bank are kept as text primary keys, because they are stable and globally unique (no collisions across the 2,498 questions). Every migration is written by hand. Autogenerate is only used as a cross-check.

### 5.1 Catalog

```sql
-- 0001_levels_subjects
CREATE TABLE levels (
  id          smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE CHECK (slug IN ('college', 'high_school')),
  name        text NOT NULL,            -- 'College entrance' | 'High school entrance'
  exam_label  text NOT NULL,            -- 'UPCAT' | 'PSHS NCE' (admin and paper mapping only)
  sort_order  smallint NOT NULL,
  is_open     boolean NOT NULL DEFAULT true    -- false shows "coming soon"
);
CREATE TABLE subjects (
  id              smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  level_id        smallint NOT NULL REFERENCES levels(id),
  slug            text NOT NULL,         -- app slug: math, science, reading, language, english, abstract
  bank_slug       text NOT NULL,         -- bank file slug: mathematics, reading-comprehension, ...
  name            text NOT NULL,
  short_name      text NOT NULL,
  sort_order      smallint NOT NULL,
  is_figure_only  boolean NOT NULL DEFAULT false,   -- abstract reasoning
  is_generatable  boolean NOT NULL DEFAULT true,    -- false for abstract reasoning
  UNIQUE (level_id, slug),
  UNIQUE (level_id, bank_slug)
);
```

Seed rows go in the same migration. Order follows the prototype's `EXAM_SUBJECTS`:
- college: math (`mathematics`), science, reading (`reading-comprehension`), language (`language-proficiency`)
- high_school: science, math (`mathematics`), english, abstract (`abstract-reasoning`, figure-only, not generatable)

Both levels have four subjects, so 1,200 a day is still five full exams at either level.

```sql
-- 0002_topics
CREATE TABLE topics (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject_id  smallint NOT NULL REFERENCES subjects(id),
  slug        text NOT NULL,
  name        text NOT NULL,
  sort_order  smallint NOT NULL,
  is_active   boolean NOT NULL DEFAULT true,
  UNIQUE (subject_id, slug),
  UNIQUE (id, subject_id)          -- target of the composite FK from questions
);

-- 0003_sources_sections
CREATE TABLE sources (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug       text NOT NULL UNIQUE,         -- 'upcat', 'pisay1', 'pisay2', 'pisay4', 'pisay5', 'mbb'
  level_id   smallint NOT NULL REFERENCES levels(id),
  title      text,
  publisher  text,
  kind       text,                         -- 'commercial', 'free', ...
  file       text
);
CREATE TABLE sections (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id   integer NOT NULL REFERENCES sources(id),
  subject_id  smallint NOT NULL REFERENCES subjects(id),
  code        text NOT NULL,
  directions  text,                        -- NULL for the 138 questions whose section has no directions
  UNIQUE (source_id, subject_id, code)
);
```

Topics are data, not migrations. The loader upserts them: college from each bank file's `topics` array, high school from the files (identical to `topics_hs.json`). Topic and subject uniqueness is always scoped to the parent, because `reading-comprehension` is a college subject **and** a high-school English topic.

### 5.2 Bank content

```sql
-- 0004_figures
CREATE TABLE figures (
  id             text PRIMARY KEY,           -- basename without extension, e.g. 'pisay1-ar-001'
  source_id      integer NOT NULL REFERENCES sources(id),
  r2_key         text NOT NULL UNIQUE,       -- 'high_school/pisay1/pisay1-ar-001-3fa9c2d1.webp'
  original_path  text NOT NULL,              -- relative to BANK_DIR
  source_sha256  char(64) NOT NULL,          -- of the original file
  sha256         char(64) NOT NULL,          -- of the uploaded (resized) bytes
  content_type   text NOT NULL DEFAULT 'image/webp',
  width          integer NOT NULL CHECK (width > 0),
  height         integer NOT NULL CHECK (height > 0),
  bytes          integer NOT NULL CHECK (bytes > 0),
  alt            text,                       -- longest alt among the questions that use it
  uploaded_at    timestamptz
);

-- 0005_passages
CREATE TABLE passages (
  id          text PRIMARY KEY,              -- bank ids kept
  subject_id  smallint NOT NULL REFERENCES subjects(id),
  source_id   integer REFERENCES sources(id),
  title       text,
  language    text CHECK (language IN ('en', 'fil')),   -- NULL when unknown (college)
  text        text NOT NULL
);
CREATE INDEX passages_subject_idx ON passages (subject_id);

-- 0006_questions
CREATE TABLE questions (
  id               text PRIMARY KEY,
  origin           text NOT NULL DEFAULT 'bank' CHECK (origin IN ('bank', 'generated')),
  subject_id       smallint NOT NULL REFERENCES subjects(id),
  topic_id         integer NOT NULL,
  source_id        integer REFERENCES sources(id),          -- NULL for generated
  passage_id       text REFERENCES passages(id),
  depends_on       text REFERENCES questions(id),
  figure_id        text REFERENCES figures(id),
  figure_alt       text,                                    -- per-question alt override
  section_id       integer REFERENCES sections(id),
  subsection       text,
  printed_number   integer,
  page             integer,
  sort_key         integer NOT NULL DEFAULT 0,              -- bank order inside its file
  stem             text NOT NULL,
  options          jsonb NOT NULL,                          -- [{"label":"A","text":"..."}]
  key              char(1) NOT NULL CHECK (key ~ '^[A-E]$'),
  key_source       text NOT NULL DEFAULT 'printed' CHECK (key_source IN ('printed', 'fixed')),
  explanation      text,
  topic_hint       text,
  stimulus_note    text,
  flags            text[] NOT NULL DEFAULT '{}',            -- never sent to students
  status           text NOT NULL DEFAULT 'active'
                   CHECK (status IN ('active', 'inactive', 'flagged', 'removed')),
  inactive_reason  text,
  edited_at        timestamptz,                             -- set by admin edits; the loader keeps them
  removed_at       timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (topic_id, subject_id) REFERENCES topics (id, subject_id),
  CHECK (jsonb_typeof(options) = 'array' AND jsonb_array_length(options) BETWEEN 2 AND 5),
  CHECK (depends_on IS NULL OR depends_on <> id),
  CHECK ((status = 'removed') = (removed_at IS NOT NULL))
);
CREATE INDEX questions_pick_idx     ON questions (subject_id, topic_id) WHERE status = 'active';
CREATE INDEX questions_passage_idx  ON questions (passage_id) WHERE passage_id IS NOT NULL;
CREATE INDEX questions_depends_idx  ON questions (depends_on) WHERE depends_on IS NOT NULL;
CREATE INDEX questions_figure_idx   ON questions (figure_id)  WHERE figure_id IS NOT NULL;
CREATE INDEX questions_origin_idx   ON questions (origin, subject_id);
```

Notes:
- **Options are JSONB, not a table.** They are always read with the stem and graded by comparing labels. The loader checks that `key` is one of the option labels, which a CHECK constraint cannot do easily.
- **Status meanings.** `active` can be served. `inactive` was rejected by the loader (for example `mbb-ar-post-030`, which has letter-only options and no figure). `flagged` is a generated question LLM 2 disagreed with: it is kept for Experiment 2 and never served. `removed` is an admin soft delete (for example after an RQ3 report). Past exams keep pointing at the row, so reviews still load.
- **Bank vs. ready pool.** The bank is `origin = 'bank'`. Generated questions are `origin = 'generated'` and never join the bank (Ch 3). LLM 1's input reads only `origin = 'bank'`. The **ready pool** is the generated questions with `status = 'active'` plus the bank questions recorded as fallbacks. At exam time the builder reads every active question of the subject (bank and generated) once, so a fallback can never appear twice.

### 5.3 Users and the daily limit

```sql
-- 0007_users
CREATE TABLE users (
  clerk_id             text PRIMARY KEY CHECK (clerk_id ~ '^user_[A-Za-z0-9]+$'),
  created_at           timestamptz NOT NULL DEFAULT now(),
  last_active_at       timestamptz NOT NULL DEFAULT now(),
  default_count        smallint NOT NULL DEFAULT 60 CHECK (default_count IN (10,20,30,40,50,60)),
  timer_on_by_default  boolean NOT NULL DEFAULT true,
  is_test_account      boolean NOT NULL DEFAULT false      -- RQ3 accounts made by the researcher
);

-- 0008_usage_days
CREATE TABLE usage_days (
  user_id    text NOT NULL REFERENCES users(clerk_id) ON DELETE CASCADE,
  day        date NOT NULL,                  -- Asia/Manila calendar day
  questions  integer NOT NULL CHECK (questions >= 0),
  PRIMARY KEY (user_id, day)
);
```

**Only the Clerk id is stored.** There is no name, email or profile copy (Ch 3, Ethics and privacy; RA 10173). The UI reads the email from clerk-js in the browser.

### 5.4 Exams, answers and results

```sql
-- 0009_exams
CREATE TABLE exams (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            text NOT NULL REFERENCES users(clerk_id) ON DELETE CASCADE,
  level_id           smallint NOT NULL REFERENCES levels(id),
  type               text NOT NULL CHECK (type IN ('full', 'subject')),
  subject_id         smallint REFERENCES subjects(id),
  per_subject        smallint NOT NULL CHECK (per_subject IN (10,20,30,40,50,60)),
  timed              boolean NOT NULL,             -- timer on when the exam started
  status             text NOT NULL DEFAULT 'in_progress'
                     CHECK (status IN ('in_progress', 'done', 'abandoned')),
  question_count     smallint NOT NULL CHECK (question_count > 0),
  seed               bigint NOT NULL,              -- RNG seed used to pick and order
  created_at         timestamptz NOT NULL DEFAULT now(),
  submitted_at       timestamptz,
  abandoned_at       timestamptz,
  submit_reason      text CHECK (submit_reason IN ('submit', 'time-up')),
  ms_left            integer CHECK (ms_left >= 0),
  progress           jsonb NOT NULL DEFAULT '{}',  -- {answers, flags, current, startedSubjects, timerOn}
  progress_saved_at  timestamptz,
  CHECK ((type = 'subject') = (subject_id IS NOT NULL)),
  CHECK ((status = 'done') = (submitted_at IS NOT NULL)),
  CHECK ((status = 'abandoned') = (abandoned_at IS NOT NULL))
);
CREATE INDEX exams_user_idx ON exams (user_id, created_at DESC);
CREATE UNIQUE INDEX exams_one_in_progress ON exams (user_id) WHERE status = 'in_progress';

CREATE TABLE exam_sections (
  exam_id         uuid NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  position        smallint NOT NULL,
  subject_id      smallint NOT NULL REFERENCES subjects(id),
  question_count  smallint NOT NULL,
  minutes         smallint NOT NULL,
  PRIMARY KEY (exam_id, position),
  UNIQUE (exam_id, subject_id)
);

-- 0010_exam_items
CREATE TABLE exam_items (
  exam_id           uuid NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  position          smallint NOT NULL,           -- 0-based index across the exam
  number            smallint NOT NULL,           -- 1-based number shown to the student (stable)
  section_position  smallint NOT NULL,
  subject_id        smallint NOT NULL REFERENCES subjects(id),
  topic_id          integer NOT NULL REFERENCES topics(id),   -- snapshot at build time
  question_id       text NOT NULL REFERENCES questions(id),   -- RESTRICT: questions are never hard-deleted
  passage_id        text REFERENCES passages(id),
  is_repeat         boolean NOT NULL DEFAULT false,           -- picked by the least-recently-seen fallback
  PRIMARY KEY (exam_id, position),
  UNIQUE (exam_id, number),
  UNIQUE (exam_id, question_id),
  FOREIGN KEY (exam_id, section_position) REFERENCES exam_sections (exam_id, position)
);
CREATE INDEX exam_items_question_idx ON exam_items (question_id);

-- 0011_answers
CREATE TABLE answers (
  exam_id      uuid NOT NULL,
  position     smallint NOT NULL,
  question_id  text NOT NULL REFERENCES questions(id),
  chosen       char(1) CHECK (chosen ~ '^[A-E]$'),    -- NULL = left blank
  key          char(1) NOT NULL,                      -- key at grading time
  is_correct   boolean NOT NULL,
  PRIMARY KEY (exam_id, position),
  FOREIGN KEY (exam_id, position) REFERENCES exam_items (exam_id, position) ON DELETE CASCADE
);

-- 0012_scores_topic_results
CREATE TABLE exam_subject_scores (
  exam_id     uuid NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  subject_id  smallint NOT NULL REFERENCES subjects(id),
  correct     smallint NOT NULL CHECK (correct >= 0),
  total       smallint NOT NULL CHECK (total >= correct),
  PRIMARY KEY (exam_id, subject_id)
);
CREATE TABLE exam_topic_results (
  exam_id     uuid NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  user_id     text NOT NULL REFERENCES users(clerk_id) ON DELETE CASCADE,  -- denormalized for w_t
  subject_id  smallint NOT NULL REFERENCES subjects(id),
  topic_id    integer NOT NULL REFERENCES topics(id),
  correct     smallint NOT NULL CHECK (correct >= 0),
  total       smallint NOT NULL CHECK (total >= correct),
  PRIMARY KEY (exam_id, topic_id)
);
CREATE INDEX exam_topic_results_user_idx ON exam_topic_results (user_id, subject_id, topic_id);

-- 0013_seen_questions
CREATE TABLE seen_questions (
  user_id        text NOT NULL REFERENCES users(clerk_id) ON DELETE CASCADE,
  question_id    text NOT NULL REFERENCES questions(id),
  first_seen_at  timestamptz NOT NULL,
  last_seen_at   timestamptz NOT NULL,
  times_seen     integer NOT NULL DEFAULT 1 CHECK (times_seen >= 1),
  PRIMARY KEY (user_id, question_id)
);
CREATE INDEX seen_questions_recent_idx ON seen_questions (user_id, last_seen_at);
```

Each answer is saved, not only the totals: `w_t` is a share of past answers, and review needs every answer. The key at grading time is copied into `answers.key`, so a later admin fix to a key does not silently change old scores.

### 5.5 Batch pipeline records (Experiment 2)

```sql
-- 0014_generation
CREATE TABLE generation_runs (
  id                     text PRIMARY KEY,           -- 'run-001'
  level_id               smallint NOT NULL REFERENCES levels(id),
  started_at             timestamptz NOT NULL,
  finished_at            timestamptz,
  status                 text NOT NULL CHECK (status IN ('running', 'done', 'failed')),
  counts_for_experiment  boolean NOT NULL DEFAULT true,
  llm1_provider          text NOT NULL,
  llm1_model             text NOT NULL,
  llm2_provider          text NOT NULL,
  llm2_model             text NOT NULL,
  prompt_version         text NOT NULL,
  settings               jsonb NOT NULL DEFAULT '{}',
  note                   text
);
CREATE TABLE generation_items (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run_id             text NOT NULL REFERENCES generation_runs(id),
  question_id        text NOT NULL UNIQUE REFERENCES questions(id),   -- the generated question
  subject_id         smallint NOT NULL REFERENCES subjects(id),
  topic_id           integer NOT NULL REFERENCES topics(id),
  kind               text NOT NULL CHECK (kind IN ('new', 'variant')),
  variant_of         text REFERENCES questions(id),                   -- bank question it came from
  passage_id         text REFERENCES passages(id),
  attempt            smallint NOT NULL DEFAULT 1,
  llm1_key           char(1) NOT NULL,
  llm2_option_order  text[] NOT NULL,       -- original labels in the order LLM 2 saw them
  llm2_choice        char(1),               -- label LLM 2 picked, in shuffled positions
  llm2_answer        char(1),               -- mapped back to the original option
  agreed             boolean NOT NULL,
  human_label        text CHECK (human_label IN
                       ('key_wrong_llm2_right', 'key_wrong_llm2_wrong', 'question_faulty', 'false_alarm')),
  human_answer       char(1),
  human_note         text,
  labelled_at        timestamptz,
  CHECK (human_label IS NULL OR NOT agreed)          -- agreements are not hand-checked (D8)
);
CREATE INDEX generation_items_run_idx ON generation_items (run_id, subject_id, topic_id);
ALTER TABLE passages ADD COLUMN origin text NOT NULL DEFAULT 'bank' CHECK (origin IN ('bank', 'generated'));
ALTER TABLE passages ADD COLUMN run_id text REFERENCES generation_runs(id);

-- 0015_fallbacks
CREATE TABLE fallbacks (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run_id            text NOT NULL REFERENCES generation_runs(id),
  flagged_item_id   bigint NOT NULL UNIQUE REFERENCES generation_items(id),
  bank_question_id  text NOT NULL REFERENCES questions(id),
  created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE run_bank_items (     -- figure questions taken straight from the bank, counted apart
  run_id       text NOT NULL REFERENCES generation_runs(id),
  question_id  text NOT NULL REFERENCES questions(id),
  reason       text NOT NULL CHECK (reason IN ('figure', 'picture_passage')),
  PRIMARY KEY (run_id, question_id)
);
```

This keeps every dimension the analysis needs: disagreement rate (flagged / generated) and replacement rate (fallbacks / run size), by level, subject, topic and kind. Flagged questions are kept with `status = 'flagged'` so the researcher can label every one (D7). Figure questions taken straight from the bank go in `run_bank_items`, not `fallbacks`, so they do not inflate the replacement rate. Experiment 1's 280 questions stay out of the database, in a spreadsheet or JSON.

### 5.6 Audit log

```sql
-- 0016_audit_log
CREATE TABLE audit_log (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id     text NOT NULL,          -- admin Clerk id (no FK: the log outlives accounts)
  action       text NOT NULL,          -- 'question.edit', 'question.remove', 'question.restore', 'item.label', 'user.flag'
  target_type  text NOT NULL,
  target_id    text NOT NULL,
  before       jsonb,
  after        jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_target_idx ON audit_log (target_type, target_id, created_at DESC);
```

Every RQ3-driven removal and every edit to a bank question leaves a trace, which the write-up can cite.

### 5.7 Alembic

- `migrations/env.py` reads `DATABASE_URL` through the same normalizer as the app and uses `models.Base.metadata` as `target_metadata`, for `alembic check` only.
- Revisions use readable ids (`0001_levels_subjects`, and so on), one concern per file, each with a working `downgrade()`.
- `test_migrations.py` runs `upgrade head`, then `downgrade base`, then `upgrade head` on an empty database, and then `alembic check` to confirm the models and migrations agree.
- Production runs `alembic upgrade head` in Heroku's release phase (section 13).

### 5.8 Learn

Added 2026-12-23. Design: [LEARN_PLAN.md](LEARN_PLAN.md). Every column, check and index: section C1 of the [build plan](superpowers/plans/2026-12-23-learn.md).

| Migration | What it adds |
|---|---|
| `0031_learn` | `users.exam_date` (date, null until given) and `users.buzz` (boolean, default true); the four tables below |
| `0032_seed_reviews` | data only: each student's 45 newest questions whose latest non-blank answer was wrong go on the review list, all due that day |

| Table | One row is | Key |
|---|---|---|
| `review_items` | a question the student got wrong: `stage` 0 to 3, `due_on` (null once done), `last_answer_at` | (`user_id`, `question_id`) |
| `quick_sets` | a Quick 5 as it was given out: topic, `question_ids` in order, Manila `day` | (`user_id`, `id`) |
| `learn_answers` | an answer given in Learn: `kind` (`review`, `quick5` or `lesson`), the bank question and letter or the lesson and step, `is_correct`, `answered_at` | (`user_id`, `id`) |
| `learn_finishes` | a finished lesson, Quick 5 or Daily review | (`user_id`, `id`) |

- The ids in the last three are made on the phone, so a batch sent twice adds nothing. All four go with the account (`ON DELETE CASCADE`).
- **Study data stays clean:** Learn never writes `exams`, `exam_items`, `answers`, `exam_topic_results` or `exam_subject_scores`, and its answers are not in the weak-topic split or the score trend. It does add to `usage_days` and `seen_questions`, for Quick 5 only.
- **Computed on read, never saved:** topic levels, the streak and the day's tasks.
- **One lock per student:** a sync, a new Quick 5, an exam start and a submit first take the student's `users` row (`lock_user`, `FOR NO KEY UPDATE`) and hold it to the commit, so two phones take turns. The order after it is the same everywhere: exams, questions, `review_items`, `learn_answers`. A key fix already holds its question, so it never waits for a user.
- A key fix re-marks `learn_answers` too, and moves the question on or off the review list of each student whose latest answer changed sides.

---

## 6. Exam building algorithm

Inputs: user `u`, level `L`, type (`full` or `subject`), subject `s` when the type is `subject`, `N` questions per subject (10, 20, 30, 40, 50 or 60; default 60), and the timer setting.

**Scope.** For `full`, every subject of `L` in `sort_order`. For `subject`, just `s`.

For each subject `S` in scope:

1. **Topics.** `T` = the active topics of `S` that have at least one servable question (active, and its figure, if any, has `uploaded_at` set). `k = |T|`.
2. **Miss rates.** From `exam_topic_results` of `u`'s **submitted** exams of any type (one-subject exams count too), sum `correct_t` and `total_t` per topic. `w_t = (total_t - correct_t) / total_t`, or 0 when `total_t = 0`. Blanks are graded wrong, so they count as wrong here too.
3. **Targets.** If `u` has no past answers in `S` (this is "first exam" per subject, so it covers a first one-subject exam followed by a full one), or `Σ w = 0`: `x_t = N / k`. Otherwise `x_t = N/(2k) + (N/2) · w_t / Σ_j w_j` (Ch 3).
4. **Rounding: largest remainder.** `n_t = floor(x_t)`. Hand the remaining `N - Σ n_t` one each to the topics with the largest fractional parts. Ties go to the higher `w_t`, then the lower `sort_order`. Now `Σ n_t = N` exactly.
5. **Candidates.** Active questions of `S` (bank and generated, so one pool) that are **not** in `seen_questions` for `u` and **not** in another in-progress exam of `u`.
6. **Units.** A `depends_on` chain (a parent plus every question that depends on it, directly or through others) is one unit. It is eligible only if **every** member is a candidate, so a dependent question never appears without its parent and never alone. Every other question is a unit of one. A unit's **home topic** is its root question's topic, and the whole unit is charged to that topic. (There are only 16 dependent questions in 2,498, and charging the unit to one topic keeps the totals exact.) Passage questions are **not** forced into one unit. Ch 3 lets a bank passage carry one or a few questions, and they are grouped again for display in step 10.
7. **Pick.** Seed an RNG with `exams.seed`. For each topic in descending `n_t`, shuffle its eligible units and take them in order while `taken_t + size(unit) <= n_t`. A unit too big for the space left is skipped, and smaller ones are tried. **Whole passages first (owner decision, 2026-12-05):** a topic prefers units whose passage is already in the exam, and when a unit opens a passage, the passage's other units are pulled in wherever their own topic still has room. Topic counts stay exact, and a Reading section becomes a few passages with several questions each.
8. **Shortfall.** If topic `t` runs out, `short_t = n_t - taken_t`. Spread the total shortfall over the topics that still have eligible units, by largest remainder in proportion to `x_t`, and repeat step 7 for them. Loop until the subject reaches `N` or no topic has eligible units left (Ch 3: "the rest come from the other topics").
9. **Least-recently-seen fallback (Decision).** The paper does not cover a subject that runs out of unseen questions. Abstract Reasoning is 100% bank figure questions and will run out first for heavy users. When step 8 cannot reach `N`, fill the gap from active questions of `S` that `u` **has** seen. Take them in order of `last_seen_at` ascending, with random tie-breaks, aim for the topics that are still short first, apply the same unit rules, and set `exam_items.is_repeat = true` on them. If the subject has fewer than `N` active questions in total, the exam is shorter. `POST /exams` reports `shortBy` per subject, and the daily limit is charged for the real count.
10. **Order (Decision).**
    - Sections follow the subject `sort_order`.
    - Inside a section, the picked units are shuffled with the seeded RNG into a sequence.
    - Questions that share a passage are then pulled together into one block. The block sits where its first question landed and keeps bank order (`sort_key`) inside, so each passage is shown once with its questions under it.
    - A dependent question always sits right after its parent.
    - **Options are never shuffled for students.** 427 high-school questions have options drawn in the figure, the error-identification items use letters in the stem, and the True/False items keep their printed order. Ch 3 only shuffles options for LLM 2.
11. **Numbering.** `position` is 0-based across the exam and `number = position + 1`. Both are saved, so the number a student sees is the same in the exam, the review and the admin lookup (RQ3 participants report question numbers).
12. **Minutes per section (Decision).** `ceil(count × MINUTES_PER_QUESTION)`, default 1 minute per question, which matches the prototype's 60 minutes per 60 questions.

**Writing the exam (one transaction).**

0. Turnstile is confirmed first (section 11). `verified_start` is declared before `CurrentUser`, so a failed check does no database work at all, not even the `users` upsert. (A request whose body fails validation still gets the upsert before its 422.)
1. Check that `u` has no in-progress exam. The partial unique index enforces this; if one exists, answer 409 `in_progress` with its id.
2. Pre-check the daily limit: `used + N × subjects > DAILY_LIMIT` returns 409 before any building.
3. Build the exam (steps 1 to 12).
4. Insert `exams`, `exam_sections` and `exam_items`.
5. Charge the daily limit with the real question count (section 9). If the conditional upsert returns no row, roll back and answer 409.
6. Commit and return `201 {id}`.

**Plan preview.** `GET /api/exams/plan` runs the same builder as `POST` (steps 1 to 9, with a throwaway seed) and reports what each topic got, so the S2 preview matches what `POST` builds unless the pool changes in between. `perSubject` defaults to the user's default count.

**Questions are marked seen on submit**, as Ch 3 says ("after the student submits"). Questions in an in-progress exam are left out of new exams (step 5). Questions from an abandoned exam become eligible again (owner decision: only a submit marks questions seen, but the daily limit is still charged when the exam starts). A Quick 5 is the exception: its questions are marked seen when the set is given out, because their answers go to the phone with them (section 8.4).

---

## 7. Grading (one transaction, Ch 3: "saved scores are not lost or half-written")

`POST /api/exams/{id}/submit` (the student's `users` row is locked first, section 5.8):

1. `SELECT ... FOR UPDATE` the exam row. If it is `done`, return the existing record with 200. Submit is idempotent, so a retry after a dropped connection is safe. If it is `abandoned`, answer 409.
2. For each `exam_items` row: `chosen` = the submitted label if it is one of that question's option labels, else NULL. `key` = the question's current key. Insert into `answers`.
3. Insert `exam_subject_scores` (correct and total per subject) and `exam_topic_results` (per topic, with `user_id`).
4. Upsert `seen_questions` for every item: insert with `first_seen_at = last_seen_at = now()`, or on conflict set `last_seen_at = now()` and `times_seen = times_seen + 1`.
5. Update the exam: `status = 'done'`, `submitted_at`, `submit_reason`, `ms_left`, clear `progress`.
6. Put the wrong, non-blank answers on the student's review list (section 5.8).
7. Commit, then return the graded `ExamRecord`.

Late submits are accepted. The timer can be switched off mid-exam (Ch 3), so the server records `ms_left` and `submit_reason` but does not enforce a deadline. On time-up the client submits by itself with `reason: 'time-up'`.

---

## 8. API

All paths are under `/api`. JSON uses camelCase (Pydantic `alias_generator=to_camel`), to match the TypeScript types.

**Errors** use one shape: `{"code": "daily_limit", "message": "Plain sentence for the UI", "details": {...}}`.
- 401 `unauthenticated`: the client sends the user to `login`.
- 403 `forbidden` or `turnstile_failed`.
- 404 `not_found`.
- 409 `daily_limit`, `in_progress`, `exam_done`, `exam_abandoned`, `exam_not_done`, `no_questions` (no servable question for any subject of a new exam).
- 422 `validation` (FastAPI's details are mapped into `details`), or `level_closed`.

**Auth levels:** `public`, `user` (a valid Clerk session JWT; the `users` row is created on first sight), `admin` (user plus a Clerk id in `ADMIN_CLERK_IDS`).

### 8.1 Shared types (wire format)

```ts
type ExamLevel = 'college' | 'high_school';
type SubjectSlug = 'math' | 'science' | 'reading' | 'language' | 'english' | 'abstract';
type QuestionCount = 10 | 20 | 30 | 40 | 50 | 60;
interface FigureRef { url: string; width: number; height: number; alt: string | null }
interface Option { label: string; text: string }                    // 2 to 5 options, labels A-E
interface Passage { id: string; title: string | null; text: string }
interface PaperQuestion { id: string; topic: string; passageId: string | null; stem: string;
  figure: FigureRef | null; options: Option[]; dependsOn: string | null }
interface Question extends PaperQuestion { key: string; explanation: string | null;
  source: string | null }                                           // sources.slug; null when it has none
interface SubjectScore { slug: SubjectSlug; correct: number; total: number }
interface TopicScore { subject: SubjectSlug; topic: string; correct: number; total: number }
interface WeakTopic extends TopicScore { name: string; percent: number }   // weakest first
interface ExamRecord {
  id: string; level: ExamLevel; type: 'full' | 'subject'; subject?: SubjectSlug;
  perSubject: QuestionCount; questionCount: number; timed: boolean;
  status: 'in-progress' | 'done';
  createdAt: string; submittedAt: string | null; date: string;   // date = Manila ISO day
  subjects: SubjectScore[]; topics: TopicScore[];                  // empty while in progress
  answered?: number; msLeft?: number | null;                       // msLeft in progress only
}
interface Usage { usedToday: number; dailyLimit: number; left: number; resetsAt: string }
```

### 8.2 Public and student endpoints

| Method and path | Auth | Request | Response | Errors |
|---|---|---|---|---|
| `GET /api/health` | public | none | `{status:'ok', db:'ok'\|'down', version}` | 503 if the database is down |
| `GET /api/public-config` | public | none | `{clerkPublishableKey, turnstileSiteKey, figuresBaseUrl}`, `Cache-Control: max-age=300`. Served pages carry the same JSON inline; this is the fallback for the dev server | none |
| `GET /api/catalog` | public | none | `{levels:[{slug,name,isOpen,subjects:[{slug,name,short,isFigureOnly,topics:[{slug,name}]}]}], questionCounts, dailyLimit, minutesPerQuestion}`, cacheable | none |
| `GET /api/me` | user | none | `{role:'student'\|'admin', isTestAccount, settings:{defaultCount, timerOnByDefault, examDate, buzz}, usage: Usage, examCount}`. `examDate` is `YYYY-MM-DD` or null | 401 |
| `PATCH /api/me/settings` | user | `Partial<{defaultCount, timerOnByDefault, examDate, buzz}>` | `settings`. A null clears `examDate` and is refused for the rest; the date must be from today to 730 days ahead (Manila) | 401, 422 |
| `GET /api/me/export` | user | none | `{exportedAt, about, account:{createdAt, lastActiveAt, isTestAccount, settings}, exams:[{record: ExamRecord, answers:[{n, subject, topic, questionId, chosen, correct, flagged}]}], discardedExams:[{id, level, type, subject, mode, source, topic, fromExam, perSubject, questionCount, timed, createdAt, discardedAt}], usage:[{day, questions}], seenQuestions:[{questionId, firstSeenAt, lastSeenAt, timesSeen}], savedQuestions:[{questionId, examId, savedAt}], reports:[{questionId, examId, reason, note, reportedAt, status, fixed, closedAt, resolutionNote}], reviews:[{questionId, stage, dueOn, lastAnswerAt}], quickSets:[{id, subject, topic, questionIds, createdAt}], learnAnswers:[{kind, subject, topic, questionId, lessonId, stepId, chosen, correct, answeredAt}], learnFinishes:[{kind, level, subject, topic, lessonId, finishedAt}]}`, newest first, sent as the attachment `oplan-aral-my-data-YYYY-MM-DD.json` (Manila date) with `Cache-Control: no-store`. Only the caller's rows; questions by id only, **never text, keys or explanations**; `answers` is empty until the exam is submitted; a Learn answer's `chosen` is null while its question is in the open exam; an admin-only resolution note is null | 401 |
| `DELETE /api/me` | user | `{confirm:'DELETE'}` | 204. Deletes the user's rows (cascade) and the Clerk user, in one transaction: if the Clerk call fails, roll back and answer 502. A study account is refused before any write | 401, 403 `study_account`, 422, 502 `clerk_failed` |
| `GET /api/dashboard?level=` | user | query | `{inProgress: ExamRecord\|null, latestDone: ExamRecord\|null, recent: ExamRecord[4], fullTrend:[{id,date,percent}], weakTopics: WeakTopic[4], usage: Usage}`. `inProgress` is the user's in-progress exam whatever its level (there is at most one); `recent` is newest first; `fullTrend` is the latest 20 full exams, oldest first; `weakTopics` come from `latestDone` | 401, 422 |
| `GET /api/exams?status=&type=&level=&limit=&cursor=` | user | query (`status` is `in-progress` or `done`, `limit` 1 to 100, default 20; the cursor is opaque) | `{items: ExamRecord[], nextCursor}`, newest first (keyset on `created_at, id`); abandoned exams are never listed | 401, 422 |
| `GET /api/exams/plan?level=&type=&subject=&perSubject=` | user | query | `{subjects:[{slug, topics:[{slug,name,count,missed}], total, minutes}], total, minutes, usage: Usage}` (`missed` is 0 to 1, or null with no history) | 401, 422 |
| `POST /api/exams` | user | `{level, type, subject?, perSubject, timed, turnstileToken}` | 201 `{id, shortBy: Record<SubjectSlug, number>}` | 401; 403 `turnstile_failed`; 404 `no_account`; 409 `daily_limit` `{usedToday,left}`; 409 `in_progress` `{id}`; 409 `no_questions`; 422 `level_closed` |
| `GET /api/exams/{id}` | user (owner) | none | `ExamRecord & {previous: {id,date,percent} \| null}`. `previous` is the last done exam with the same level, type and subject, submitted before this one (the latest one while this exam is in progress). An abandoned exam is 404 | 401, 404 |
| `GET /api/exams/{id}/paper` | user (owner) | none | `{record, sections:[{slug, minutes, items:[{index, n, subject, question: PaperQuestion}]}], passages: Record<string, Passage>, progress:{answers, flags, current, startedSubjects, timerOn, msLeft}, checks}`. **Never includes `key` or `explanation`**, except in `checks`: the practice answers already locked with Check (always empty for a mock). | 401, 404, 409 `exam_done` or `exam_abandoned` |
| `PUT /api/exams/{id}/progress` | user (owner) | the `progress` object `{answers, flags, current, startedSubjects, timerOn, msLeft}`: answers and flags only for this exam's question ids, each answer one of that question's labels (null = blank, dropped), `current` inside the exam, started subjects among its sections, `msLeft` at most the exam's minutes | 204. Locks the exam row; `msLeft` goes to `exams.ms_left` | 401, 404, 409 `exam_done` or `exam_abandoned`, 422 |
| `POST /api/exams/{id}/submit` | user (owner) | `{answers: Record<qid,label>, msLeft: number\|null, reason:'submit'\|'time-up'}` | graded `ExamRecord` (idempotent: a repeat returns the same record and changes nothing). Answers for questions outside the exam are ignored; a label that is not one of the question's options is graded as a blank | 401, 404, 409 `exam_abandoned`, 422 |
| `DELETE /api/exams/{id}` | user (owner) | none | 204. Marks an in-progress exam `abandoned`; repeating it on an abandoned exam is also 204. The quota is not refunded (Ch 3: every exam uses up its count) and no question is marked seen | 401, 404, 409 `exam_done` |
| `GET /api/exams/{id}/review` | user (owner) | none | `{record, sections:[{slug, items:[{index, n, subject, question: Question, chosen: string\|null, correct: boolean}]}], passages}`. `key` is the key the exam was graded with (`answers.key`); `explanation` is null when none is written ("No explanation yet"); `question.source` is the slug of the reviewer it comes from, or null | 401, 404, 409 `exam_not_done` or `exam_abandoned` |
| `GET /api/progress?level=` | user | query | `{subjects:[{slug, trend:[{examId,date,percent}]}], topics:[{subject,topic,correct,total}], weakest: WeakTopic[4]}`, over every done exam of the level. Percents are whole numbers, halves rounded up (as `Math.round`); weakest ties go to the topic with more answers | 401, 422 |

Every `/api/exams/{id}` route answers 404 for an exam that is missing, belongs to someone else, or has an id that is not a UUID, so ids cannot be probed. `ExamRecord.date` is the Manila day of `submittedAt` once done, else of `createdAt`; `subject` is left out for full exams, and `msLeft` for done ones (`msLeft` is null while the timer is off). `answered` counts the saved answers while in progress and the graded ones (blanks left out) once done.

Passages are sent once per response in `passages` and referenced by `passageId`, because one RC passage can be 5,700 characters. The client rebuilds `ExamItem.passage` from the map.

### 8.3 Admin endpoints (`require_admin` on the whole router)

| Method and path | Request | Response | Errors |
|---|---|---|---|
| `GET /api/admin/overview` | none | `{bankCounts: Record<ExamLevel, Partial<Record<SubjectSlug,number>>>, poolCounts: (same shape), studentStats:{signUps, testAccounts, examsThisWeek, activeToday}, runsPlanned, runsDone, latestRun: RunSummary\|null}` | 401, 403 |
| `GET /api/admin/questions?source=bank\|pool&level=&subject=&topic=&kind=&outcome=&status=&figure=&passage=&q=&cursor=&limit=` | query (`limit` at most 100, keyset on `id`) | `{items: AdminQuestion[], total, nextCursor}` | 401, 403, 422 |
| `GET /api/admin/questions/{id}` | none | `AdminQuestion & {passage: Passage\|null, usedInExams: number, check: LlmCheck\|null, auditLog: AuditEntry[]}` (flagged and removed rows included; `check` is the batch check of a pool row; the latest 50 log entries, newest first) | 401, 403, 404 |
| `PATCH /api/admin/questions/{id}` | `{topic, stem, options: Option[2..5], key, explanation: string\|null}` | `AdminQuestion`. Sets `edited_at` and writes the audit log; a changed key sets `key_source = 'fixed'`; an unchanged body is a no-op; a blank explanation is saved as none | 401, 403, 404, 422 (key not among the labels, labels not distinct A-E, topic not an active topic of the question's subject) |
| `DELETE /api/admin/questions/{id}` | `{reason?: string}` | 204. Soft delete: `status = 'removed'`, `removed_at` set, audit log (with the reason). Repeating it is also 204 and changes nothing | 401, 403, 404 |
| `POST /api/admin/questions/{id}/restore` | none | `AdminQuestion`, back in the status it had before the removal (from the audit log), so a flagged question stays flagged | 401, 403, 404, 409 `not_removed` |
| `GET /api/admin/runs` | none | `{runs: Run[], runsPlanned, runsDone}` | 401, 403 |
| `GET /api/admin/runs/{id}` | none | `Run & {disagreementQuestions: AdminQuestion[]}` (one call, not N; named apart from the `disagreements` count) | 401, 403, 404 |
| `PATCH /api/admin/generation-items/{id}` | `{humanLabel, humanAnswer?, humanNote?}` | the item `{id, runId, questionId, kind, llm1Key, llm2Answer, agreed, humanLabel, humanAnswer, humanNote, labelledAt}`; relabelling replaces the label; audit log | 401, 403, 404, 422 `item_agreed` (agreed items cannot be labelled) or `validation` (`humanAnswer` not one of the question's options) |
| `GET /api/admin/users?test=` | query | `{items:[{clerkId, createdAt, lastActiveAt, isTestAccount, examCount}]}` (Clerk ids only, newest first; `examCount` = done exams) | 401, 403 |
| `PATCH /api/admin/users/{clerkId}` | `{isTestAccount}` | the user (same shape as a list item); audit log `user.flag` when the flag changes | 401, 403, 404, 422 |
| `GET /api/admin/exams/{id}` | none | `{record: ExamRecord\|null, status: 'in-progress'\|'done'\|'abandoned', userId, items:[{n, questionId, subject, topic, isRepeat}]}` (answers which question was number 37 in a participant's exam; `record` is null for an abandoned exam, which has none) | 401, 403, 404 |

`AdminQuestion` is the prototype type with `exam` renamed to `level` (`topic` is the topic slug), plus `figure: FigureRef | null` (shown even before the upload, unlike for students), `dependsOn`, `status`, `keySource`, `flags`, `editedAt`, and, for pool rows only, `kind`, `llm2Answer`, `outcome: 'agreed' | 'replaced'`, `runId`, `itemId` (the generation item to label), `humanLabel`, `humanAnswer`, `humanNote`, `replacedBy`. `RunSummary` is `{id, level, status, date, startedAt, finishedAt, countsForExperiment, llm1Model, llm2Model, generated, disagreements, fallbacks, bankFills}` (`date` is the Manila day the run started). `Run` is `RunSummary` plus `rows: [{subject, topic, name, generated, agreed, replaced}]` and `disagreementIds`.

**Overview counts.** `bankCounts` counts active bank questions and `poolCounts` the ready pool (active generated questions plus active bank fallbacks); both list every subject of every level, with 0 when empty. `studentStats` leaves out the `ADMIN_CLERK_IDS` accounts: `signUps` counts non-test accounts, `examsThisWeek` the exams started in the last 7 days and `activeToday` the accounts seen since Manila midnight. `runsDone` counts done runs that count for the experiment. Every admin change (`question.edit`, `question.remove`, `question.restore`, `item.label`, `user.flag`) writes its audit entry in the same transaction.

**Figure upload from the admin editor (`POST /api/admin/questions/{id}/figure`) is deferred.** The dyno cannot run wrangler, and there are no R2 S3 keys. Until the owner creates an R2 API token, figures change only through the loader. See the open questions.

### 8.4 Learn endpoints

All need sign-in. Unlike an exam paper, the questions here carry `key` and `explanation`, so feedback on the phone needs no request. A question in the student's open exam is never sent, nor one whose parent is in it. Full request and response shapes: section C2 of the [build plan](superpowers/plans/2026-12-23-learn.md) and `schemas/learn.py`, `schemas/learn_home.py`.

| Method and path | Request | Response | Errors |
|---|---|---|---|
| `GET /api/learn?level=` | query | `{level, streak:{days, todayDone}, review:{left, doneToday}, mock:{due, doneToday, lastOn, openExamId}, topicDone:{kind, subject, topic, lessonId, size}\|null, examDate, daysLeft, topics:[{subject, topic, state, answered, correct, rank, newLeft, openSet:{size, left}\|null}], finishedLessons, usage: Usage}`. `state` is `new`, `learning`, `good` or `mastered`; `rank` 0 is the topic to work on first; `openSet` is the topic's half-done Quick 5 from today, which goes on uncharged; `size` is how many questions a Quick 5 had. The streak and exam date are the same at both levels | 401, 422 |
| `GET /api/learn/review?level=` | query | `{questions: LearnQuestion[], passages}`: what is due today, oldest first, at most 15 a day at each level; empty when nothing is due. `LearnQuestion` is `Question` plus `subject` and `before` (the questions it depends on, shown with their answers and not asked). `Cache-Control: no-store` | 401, 422 |
| `POST /api/learn/quick-5` | `{id, level, subject, topic}`; `id` is a UUID made on the phone | `{id, subject, topic, questions: LearnQuestion[], passages, answered: Record<qid, boolean>, usage: Usage}`. The same `id`, or a topic whose set from today is unfinished, returns that set, uncharged and with only the questions still to answer. `Cache-Control: no-store` | 401; 404 `no_account`; 409 `daily_limit` `{usedToday,left}`; 409 `no_new_questions`; 422 (`level_closed` included); 429 |
| `POST /api/learn/sync` | `{sentAt, answers (at most 50), finishes (at most 20)}`, each item with its `kind`, `id` and `at` | `{saved: uuid[], rejected:[{id, code}]}`: every id sent is in exactly one list. One bad item never blocks the others; `code` is `not_on_list`, `not_in_set`, `not_an_option`, `unknown_topic` or `unknown_set` | 401; 404 `no_account`; 422; 429 |

- **Grading:** the server marks every bank question from the letter chosen. Only a lesson step's result is taken as sent, because lessons live in the web app.
- **Time:** the phone's clock is not trusted. An item is stored at the server's time less its age (`sentAt` - `at`, kept between 0 and 7 days).
- **Review list:** a wrong answer in an exam, a practice or a Quick 5 comes back the next day. Right when due: 3 days, then 7, then done. Wrong again: back to the start.
- **Limits:** each user can send 60 syncs at once, then 1 a second, and ask for 10 Quick 5s at once, then 1 every 5 seconds (`rate_limit.py`, per worker). At most 1,000 answers and finishes are kept per student and day.

---

## 9. Daily limit

- 1,200 questions per account per **Asia/Manila calendar day** (Ch 3). Both levels have four subjects, so it stays five full exams of 60.
- It is charged **when the exam is created**, at the exam's real question count, and is not refunded when an exam is abandoned.
- The charge is one atomic statement inside the exam's transaction:

```sql
INSERT INTO usage_days (user_id, day, questions) VALUES (:u, :day, :n)
ON CONFLICT (user_id, day) DO UPDATE
  SET questions = usage_days.questions + EXCLUDED.questions
  WHERE usage_days.questions + EXCLUDED.questions <= :limit
RETURNING questions;
```

  No row back means the limit would be passed: roll back and answer 409. Two tabs creating exams at the same moment cannot both slip past, because the row lock serializes them.
- **Learn:** a new Quick 5 is charged the same way when it is given out, for the questions it really has (at most 5, fewer when less is left). Opening the same set again, Daily review and lessons are not charged.
- `resetsAt` is the next Manila midnight as an ISO timestamp. `services/timeutil.py` uses `zoneinfo.ZoneInfo('Asia/Manila')`. The container installs `tzdata` (the PyPI package), so this also works on Windows.

---

## 10. Clerk JWT verification and admin access

**Verify every request** (`auth/clerk.py`, PyJWT with `cryptography`):

1. Read `Authorization: Bearer <token>`. If it is missing, answer 401.
2. Work out the issuer: the Clerk publishable key's third `_` segment, base64-decoded, minus the trailing `$`, gives the Frontend API host, so the issuer is `https://<host>`. This is the same derivation `web-app/src/lib/auth/clerk.ts` uses. `CLERK_ISSUER` overrides it.
3. JWKS URL = `<issuer>/.well-known/jwks.json`. A `PyJWKClient` caches the keys for 1 hour and refetches when it meets an unknown `kid` (key rotation).
4. `jwt.decode(token, key, algorithms=['RS256'], issuer=issuer, leeway=CLERK_JWT_LEEWAY_SECONDS, options={'require': ['exp', 'nbf', 'iat', 'sub', 'iss']})`.
5. **Authorized parties:** if `azp` is present it must be in `CLERK_AUTHORIZED_PARTIES`, otherwise 401. This blocks tokens minted for another origin.
6. `sub` (`user_...`) is the user id. `current_user` upserts the `users` row and bumps `last_active_at` at most once every 5 minutes.

Tokens are never logged. The client calls `clerk.session.getToken()` before **every** request and never stores the token: it lasts about 60 seconds and clerk-js refreshes it.

**Deleting an account** calls `DELETE https://api.clerk.com/v1/users/{id}` with `CLERK_SECRET_KEY` through httpx. That is the only Clerk Backend API call, so the plan uses PyJWT and httpx instead of the `clerk-backend-api` SDK named in SP_PLAN. Ch 3 only requires that the server checks the token.

**Admin access (Decision):** the server checks `sub ∈ ADMIN_CLERK_IDS`. It is simple, needs no Clerk dashboard setup, and the check happens on the server. `GET /api/me` returns `role`, so the frontend can hide admin links and guard admin pages, but the server check is what protects the data.

**Clerk dashboard settings (owner):** keep sign-up to email and password only, keep bot protection on at sign-up (Clerk's built-in Turnstile), and add `oplanaral.tech` to the allowed origins. A production instance (live key plus Clerk's DNS records) is needed before real students or RQ3 participants use the app (open question).

---

## 11. Turnstile before an exam starts

- The new-exam page renders its own widget with `action: 'start-exam'`, using the site key from `/api/public-config` and the explicit-render script `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit`.
- `POST /api/exams` sends `turnstileToken`. **Before any database work**, the server posts form data to `https://challenges.cloudflare.com/turnstile/v0/siteverify` with `secret`, `response`, `remoteip` and an `idempotency_key` (a uuid). The client IP is `CF-Connecting-IP` if present, else the first `X-Forwarded-For` hop.
- It accepts only `success: true`, with `hostname` in `TURNSTILE_ALLOWED_HOSTNAMES` and `action == 'start-exam'`. Anything else, including a network error or timeout (5 s), is 403 `turnstile_failed`, and the widget resets for a fresh token. Tokens are single-use and expire after 300 s.
- Tests inject an `httpx.MockTransport`, so no test calls Cloudflare. Local dev can use Cloudflare's documented always-pass test keys.

---

## 12. Bank loader and figure upload (offline, on the owner's laptop)

Command: `uv run oplan-load --bank "$BANK_DIR" [--upload-figures] [--dry-run] [--force-edited] [--only college|high_school]`. It runs against whatever `DATABASE_URL` points to, either local Docker or Heroku.

**Source manifest.** A default manifest in `loader/manifest.py` lists paths relative to `BANK_DIR` (book slugs only, no content):

- `college`, source `upcat`: `UPCAT/bank/{mathematics,science,reading-comprehension,language-proficiency}.json`, figures in `UPCAT/bank/figures/`
- `high_school`, sources `pisay1`, `pisay2`, `pisay4`, `pisay5`, `mbb`: `_staging/<book>/{mathematics,science,english,abstract-reasoning}.json`, figures in `_staging/<book>/figures/`
- Excluded: `needs_visual.json`, `parts/`, `keys/`, `msa-proficiency-test-1/`.

A `bank.toml` in `BANK_DIR`, if present, overrides the manifest, so the bank can move out of `_staging` without a code change.

**Steps.**

1. **Read** each file into one common shape. College files have `exam` and no `level`, and use `.get()` for `passage_id` and `depends_on`, which are missing in some files. High-school files have `level` and every key. Bank subject slugs map to app slugs: `mathematics`→`math`, `reading-comprehension`→`reading`, `language-proficiency`→`language`, `abstract-reasoning`→`abstract`; `science` and `english` stay. Snake_case fields become model fields.
2. **Normalize.**
   - In college stems that say "underlined", rewrite `**x**` to `<u>x</u>`.
   - Default college `key_source` to `printed` and `flags` to `{}`.
   - Figure `"figures/x.webp"` (college) and `{file, alt}` (high school) both become `figure_id = basename`.
   - Keep the longest alt per shared figure, and store a different per-question alt in `figure_alt`.
   - Passage `language` is NULL when the file does not give it.
3. **Validate**, and stop with a report if any check fails:
   - every key is one of its question's option labels
   - 2 to 5 options, no empty text
   - every `topic` is in the file's topics
   - every `passage_id` and `depends_on` resolves, with the parent in the same file
   - no duplicate ids across files
   - every referenced figure file exists
4. **Mark inactive** any question with letter-only options (text equal to label) but no figure and no `<u>` markup in the stem. Today that catches exactly `mbb-ar-post-030`. `inactive_reason` records why.
5. **Upsert** in foreign-key order inside **one transaction**: topics, sources, sections, figures, passages, then questions (parents before children). Questions with `edited_at` set keep their edited content columns unless `--force-edited` is passed; the report lists the skipped ones.
6. **Retire** bank questions that are in the database but no longer in the files: set `status = 'inactive'` with reason `missing from bank`. Never delete them, because past exams reference them.
7. **Report** counts per level, subject and topic, plus inactive, skipped-edited and retired. With `--dry-run` the transaction rolls back after the report.

**Figures (`--upload-figures`).** Only the 521 referenced figures are processed; the 11 unreferenced files are skipped.

1. **Resize** with Pillow: at most 1,400 px wide, never upscaled, WebP quality 85, `method=6`. This cuts most of the 30.6 MB of page-resolution crops. Record width, height, bytes and the sha256 of the new bytes.
2. **Key:** `{level}/{source}/{basename}-{sha8}.webp`, where `sha8` is the first 8 hex digits of the new bytes' sha256. The key changes whenever the content changes, so cached copies can never go stale and an object is never overwritten.
3. **Skip existing:** a `HEAD {FIGURES_BASE_URL}/{key}` that returns 200 means the identical bytes are already there. This also works against a fresh database, because R2 is the source of truth.
4. **Upload** the rest, four at a time:
   `wrangler r2 object put "oplan-aral-figures/<key>" --file <tmpfile> --content-type image/webp --cache-control "public, max-age=31536000, immutable" --remote`
   `--remote` is required, because wrangler otherwise writes to its local simulator. The binary comes from `WRANGLER_BIN`, else `wrangler` on PATH, else `bunx wrangler` (on Windows, through `shutil.which`, which finds the `.cmd` shims).
5. Set `figures.uploaded_at`. A failed upload stops the run with a non-zero exit and leaves `uploaded_at` NULL. A re-run picks up where it stopped.

The API turns `r2_key` into `FigureRef.url = FIGURES_BASE_URL + '/' + r2_key`, so the domain can change without a migration.

**Seeding Heroku's database** from the laptop:
`DATABASE_URL="$(heroku config:get DATABASE_URL -a oplanaral)" uv run oplan-load --bank "$BANK_DIR"`
Run it with `--upload-figures` once against either database, since the bucket is shared. Do not use `heroku pg:push`: it needs an empty target and would copy local test users and exams.

**Tests never use the real bank.** `tests/factories.py` builds small synthetic bank files in a temp directory that cover every quirk (missing keys, `**` underline, five options, True/False, a broken letter-only question, a shared figure with two alts, a depends_on chain, a passage).

---

## 13. Deployment to Heroku

**Container stack (Decision).** The build needs bun (SvelteKit) and Python. Doing that with buildpacks needs a community bun buildpack, root-level shim files and node_modules cleanup to stay under the slug limit. One Dockerfile is simpler, matches local dev, and also makes Heroku's Python version list irrelevant. With `heroku.yml` and no `run` section, the Dockerfile's `CMD` takes the place of a Procfile.

The real files are the source of truth: `Dockerfile` (repo root; bun builds `web-app/`, uv installs `api/`, uvicorn starts the app with the factory form `oplan_api.main:create_app --factory`, because `main.py` has no module-level `app`) and `heroku.yml` (build, plus the release phase `alembic upgrade head`; no `run` section, so the Dockerfile's `CMD` is the one start command). Earlier drafts of both lived here and were wrong; do not copy them from history.

`.dockerignore` keeps out: `Question Bank PDF/`, `*.zip`, `.env`, `.env.*`, `**/node_modules`, `web-app/build`, `web-app/.svelte-kit`, `**/.venv`, `**/__pycache__`, `.claude/`, `.serena/`, `.playwright-mcp/`, `.clerk/`, `design/`, `docs/`, `tools/`. No bank file can reach the image, because the bank lives outside the repo and the build context is the repo.

**Static serving (`static.py`).** Every non-`/api` GET is resolved in this order:
1. The exact file under `STATIC_DIR`. Paths under `_app/immutable/` get `Cache-Control: public, max-age=31536000, immutable`; everything else gets `no-cache`.
2. `<path>.html`, because the site uses `trailingSlash = 'never'` and prerendered pages are `foo.html`.
3. `/` serves `index.html`.
4. `/app`, `/app/*`, `/admin`, `/admin/*` serve `200.html` (the SPA fallback) with **status 200**, so reloads and deep links to real exam ids work.
5. Anything else serves `200.html` with status 404, and the client router shows the app's error page.

Paths are resolved and must stay inside `STATIC_DIR`, to block traversal. Unknown `/api/*` paths return the JSON 404. The site is the router's default app, so it only sees requests no API route matched: a wrong method on an API route stays 405, and a non-GET request to a page is the JSON 404. Without `200.html` (or `index.html` for `/`) the miss is the JSON 404 too. Responses carry `X-Robots-Tag: noindex, nofollow` (the app stays out of search engines until the study ends), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY`, plus `Strict-Transport-Security` in production (`security_headers.py`). `GZipMiddleware` (minimum 1 KB) compresses JSON and HTML.

**One-time setup, custom domain and checks:** see [DEPLOY.md](DEPLOY.md), which the owner runs (the agent never pushes). It covers creating the app, the config vars, the first deploy (the dyno size is set after it, once a `web` process exists), reading the app's `herokuapp.com` host from `heroku apps:info` (new apps get a random suffix), seeding, the custom domain (the app redirects `http` and `www` itself), deleting the old Workers site, Clerk production and Turnstile.

---

## 14. Switching the frontend from mock data to the API

Order matters: plumbing first, then one screen per commit, then delete the mock data.

1. **Dev proxy.** In `vite.config.ts`, add `server.proxy = { '/api': 'http://localhost:8000' }`. The client uses `VITE_API_URL ?? '/api'`.
2. **Types.**
   - `ExamName` becomes `ExamLevel = 'college' | 'high_school'` with labels (`College entrance`, `High school entrance`), and `exam` becomes `level` in `ExamRecord`, `AdminQuestion` and `Run`.
   - Add `FigureRef`, `PaperQuestion`, `Usage`. Options allow A-E.
   - `ExamRecord.date` stays a Manila day; `startedAt`/`submittedAt` and `msLeft` are added.
   - `shortDate`/`longDate` format with `timeZone: 'Asia/Manila'`.
3. **Topics by (level, subject).** `topicsFor`, `topicName`, `weakTopics` and `topicSplit` take a level. The data comes from `GET /api/catalog`, loaded once and kept in memory. The split preview comes from `/api/exams/plan`, so the server owns the formula.
4. **Clerk loading.** Split `getClerk()` into a headless load for app pages (no UI bundle) and the UI load for login and sign-up. Read the publishable key from `/api/public-config` (dev falls back to `VITE_CLERK_PUBLISHABLE_KEY`). Consider loading clerk-js from Clerk's CDN script, which is about 86 KB gzipped against 572 KB for the npm build (open question on the 100 KB budget).
5. **`lib/api/client.ts`:** plain `fetch` (no new packages). It calls `await clerk.session?.getToken()` before every request and sends `Authorization: Bearer`. On 401 it goes to `login`. It throws `{status, code, details}` for other errors, and returns undefined on 204. Autosave uses `fetch(..., {keepalive: true})`, because `sendBeacon` cannot send headers.
6. **Prerender constraints.**
   - `(student)`, `(focus)` and `(admin)` layouts set `ssr = false`. They prerender an empty shell, then fetch in the browser. Loads check `browser` from `$app/env`.
   - Dynamic `[id]` routes set `prerender = false` and lose their mock `entries`.
   - The adapter fallback is renamed from `404.html` to `200.html`. FastAPI serves it with 200 for `/app/*` and `/admin/*` (section 13).
   - Marketing and auth pages stay fully prerendered.
7. **Guards.** After Clerk loads, `!clerk.user` goes to `login`. Admin layouts call `/api/me` and show the 403 state for non-admins. Loading and error states reuse the Empty components and skeletons.
8. **Screens, one commit each:** account menu (`/me` and `clerk.signOut()`), dashboard, new exam (plan, Turnstile, create, `goto(resolve(\`app/exams/${id}\`))`), take exam (paper, debounced autosave, save and leave, submit, time-up), history, results (with a new not-found state), review (real answers instead of `pretendAnswers`), progress (subject order from the level), settings and delete, then the admin overview, question lists (server paging and filters), detail, edit (five options) and remove, runs and run detail.
9. **Remove the prototype bits:** `mock.ts`, `questions.ts` sample data, `figures.ts`, `preview.ts`, `NEW_EXAM_ID`, the `finishedExam` fallback, `pendingExam`, `sampleNote`, `pretendAnswers`, the "Skip to time up" button, the login page's admin shortcut, the run-037 empty state, and the `verify-email` and `forgot-password` pages (Clerk handles both flows).
10. **Wording:** replace UPCAT and PSHS NCE with the level names across the marketing, auth, student and admin pages and the docs (list in the frontend audit). The "not affiliated with UP, PSHS or DOST" disclaimer stays until the owner decides otherwise.
11. **Checks:** `bun run check`, `bun run lint` and `bun run build` pass at every frontend commit. Rules from AGENTS.md apply: `#lib/...` imports with extensions, `resolve()` links, `$app/state`, and no new npm packages.

---

## 15. Testing

- **Runner:** `uv run pytest` in `api/`, with ruff for lint and formatting.
- **Database:** the compose Postgres has a second database, `oplan_test`, created by `docker/initdb/01-test-db.sql`. The session fixture runs `alembic upgrade head` once. Each test runs inside a connection-level transaction with SQLAlchemy's `join_transaction_mode="create_savepoint"`, so the app's own commits become savepoints and everything rolls back after the test. That is fast, and no test sees another's data.
- **Auth:** `tests/tokens.py` makes an RSA key pair at session start, overrides the JWKS provider, and mints tokens with any `sub`, `azp`, `exp` or `nbf`. That covers expired, not-yet-valid, wrong-issuer, wrong-azp and tampered tokens.
- **External calls:** Turnstile and Clerk's Backend API go through an injected `httpx.Client`. Tests pass `httpx.MockTransport`. No network calls happen in tests.
- **Data:** factories build small synthetic levels, subjects, topics and questions. **Real bank content is never used in tests and never committed.**
- **What must be covered:**
  - the weak-topic split and largest remainder: sums are exact, ties break as specified, and `Σw = 0` gives an equal split
  - units and depends_on: a dependent never appears alone
  - shortfall moves to other topics; the least-recently-seen fallback works; short exams are reported
  - passage blocks are contiguous; numbering is stable
  - the daily-limit race (two sessions in two threads cannot both pass)
  - the Manila midnight reset
  - the paper never contains `key` or `explanation` (checked by walking the JSON)
  - grading is idempotent, blanks count as wrong, seen counts go up
  - owners only: another user's exam is a 404
  - every admin route rejects non-admins
  - the loader: every bank quirk, and a re-run is a no-op
  - static routing and fallback status codes
  - migrations go up, down and up again
- **CI (later slice):** a GitHub Actions workflow with a Postgres 17 service runs ruff and pytest, then `bun run check`, `bun run lint` and `bun run build` in `web-app`. It is free for public repos.
- **Before any participant uses the app (Ch 3, Design check):** re-run Lighthouse, axe-core and Pa11y at 375 px and 1,280 px, light and dark, on the deployed app.

---

## 16. Implementation slices and commits

Each line below is one commit with one concern. Messages are Conventional Commits, imperative, at most 72 characters. Commits stay small so the history reads as a log of the build. Every commit leaves the tests passing. Before each commit: stage explicit paths only, run `git diff --cached --stat`, and scan the staged diff for secrets. Never push, amend or force.

### Slice 0: Plan (1)
1. `docs: add backend plan`

### Slice 1: API skeleton (9)
1. `chore(api): add uv project pinned to Python 3.14`
2. `chore: ignore Python test and lint caches`
3. `feat(api): add settings read from environment variables`
4. `chore(api): add .env.example with variable names only`
5. `feat(api): add app factory with a health endpoint`
6. `feat(api): add a JSON error envelope for API errors`
7. `feat(api): add a camelCase base model for API schemas`
8. `test(api): add pytest setup and a health check test`
9. `docs(api): add a README with local setup steps`

### Slice 2: Local Postgres and database plumbing (6)
1. `chore(api): add docker compose with Postgres 17`
2. `chore(api): create the test database on first start`
3. `feat(api): add SQLAlchemy engine and session dependency`
4. `feat(api): accept Heroku postgres:// database URLs`
5. `chore(api): add Alembic configuration`
6. `test(api): add a rollback-per-test database fixture`

### Slice 3: Schema, one migration and model per concern (17)
1. `feat(db): add levels and subjects with seed rows`
2. `feat(db): add topics table`
3. `feat(db): add sources and sections tables`
4. `feat(db): add figures table`
5. `feat(db): add passages table`
6. `feat(db): add questions table and indexes`
7. `feat(db): add users table`
8. `feat(db): add daily usage table`
9. `feat(db): add exams and exam sections tables`
10. `feat(db): add exam items table`
11. `feat(db): add answers table`
12. `feat(db): add subject score and topic result tables`
13. `feat(db): add seen questions table`
14. `feat(db): add generation runs and items tables`
15. `feat(db): add fallbacks and run bank items tables`
16. `feat(db): add admin audit log table`
17. `test(db): check migrations upgrade and downgrade cleanly`

### Slice 4: Bank loader (13)
1. `feat(loader): add oplan-load command with bank dir option`
2. `feat(loader): add default source manifest and bank.toml override`
3. `feat(loader): read college bank files into a common shape`
4. `feat(loader): read high school bank files into a common shape`
5. `feat(loader): turn college bold underlines into <u> tags`
6. `feat(loader): validate keys, options and references`
7. `feat(loader): mark letter-only questions with no figure inactive`
8. `feat(loader): upsert topics, sources, sections and passages`
9. `feat(loader): upsert figure metadata and shared alt text`
10. `feat(loader): upsert questions with parents first`
11. `feat(loader): keep admin-edited questions unless forced`
12. `feat(loader): retire questions missing from the bank`
13. `test(loader): cover bank quirks with synthetic fixtures`

### Slice 5: Figures to R2 (6)
1. `feat(figures): resize and re-encode figures with Pillow`
2. `feat(figures): build content-hashed R2 keys`
3. `feat(figures): upload figures with wrangler r2 object put`
4. `feat(figures): skip figures already on the public domain`
5. `feat(api): build figure URLs from FIGURES_BASE_URL`
6. `test(figures): cover keys, skips and upload failures`

### Slice 6: Public endpoints, auth and the current user (13)
1. `feat(api): add GET /api/public-config`
2. `feat(api): add GET /api/catalog`
3. `feat(auth): derive the Clerk issuer from the publishable key`
4. `feat(auth): verify Clerk session tokens against cached JWKS`
5. `feat(auth): reject tokens from unlisted authorized parties`
6. `feat(auth): add current-user dependency that creates the row`
7. `feat(auth): add admin check from ADMIN_CLERK_IDS`
8. `test(auth): cover expired, foreign and tampered tokens`
9. `feat(limits): add Manila day helpers and usage lookup`
10. `feat(api): add GET /api/me with settings and usage`
11. `feat(api): add PATCH /api/me/settings`
12. `feat(api): add DELETE /api/me and delete the Clerk user`
13. `test(api): cover catalog and me endpoints`

### Slice 7: Building exams (14)
1. `feat(limits): charge the daily limit atomically`
2. `test(limits): cover limit edges, races and the Manila reset`
3. `feat(exams): compute per-topic miss rates from past results`
4. `feat(exams): split counts with the weak-topic formula`
5. `test(exams): cover split and largest remainder rounding`
6. `feat(exams): group depends_on chains into units`
7. `feat(exams): pick unseen units for each topic`
8. `feat(exams): move a topic's shortfall to other topics`
9. `feat(exams): fall back to least recently seen questions`
10. `feat(exams): order items with passages and pairs together`
11. `test(exams): cover selection, shortfall and ordering`
12. `feat(turnstile): verify start-exam tokens with siteverify`
13. `feat(api): add GET /api/exams/plan`
14. `feat(api): add POST /api/exams`

### Slice 8: Taking an exam (7)
1. `test(api): cover exam creation errors and Turnstile`
2. `feat(api): add GET /api/exams with ExamRecord`
3. `feat(api): add GET /api/exams/{id}/paper without keys`
4. `test(api): check the paper never sends keys or explanations`
5. `feat(api): add PUT /api/exams/{id}/progress`
6. `feat(api): add DELETE /api/exams/{id} to abandon an exam`
7. `test(api): cover progress, abandon and owner checks`

### Slice 9: Grading and results (9)
1. `feat(grading): grade answers against the saved items`
2. `feat(grading): save subject scores and topic results`
3. `feat(grading): mark the exam's questions as seen`
4. `feat(api): add POST /api/exams/{id}/submit`
5. `test(grading): cover grading, blanks and repeat submits`
6. `feat(api): add GET /api/exams/{id} with the previous score`
7. `feat(api): add GET /api/exams/{id}/review`
8. `feat(api): add GET /api/progress and GET /api/dashboard`
9. `test(api): cover results, review, progress and dashboard`

### Slice 10: Admin API (11)
1. `feat(admin): add GET /api/admin/overview`
2. `feat(admin): add question list with filters and paging`
3. `feat(admin): add question detail with passage and check`
4. `feat(admin): edit questions and write the audit log`
5. `feat(admin): soft delete and restore questions`
6. `test(admin): cover question list, edit, remove and restore`
7. `feat(admin): add runs list and run detail`
8. `feat(admin): add human labels for flagged questions`
9. `feat(admin): add user list, test flag and exam lookup`
10. `test(admin): cover runs, labels, users and lookups`
11. `test(admin): reject non-admins on every admin route`

### Slice 11: Serving the web app from FastAPI (4)
1. `feat(api): serve the built web app with an SPA fallback`
2. `feat(api): add cache headers and gzip for responses`
3. `feat(api): add noindex and basic security headers`
4. `test(api): cover static routing and fallback status codes`

### Slice 12: Frontend plumbing (11)
1. `refactor(web): replace ExamName with ExamLevel`
2. `refactor(web): key topics by level and subject`
3. `feat(web): add FigureRef, PaperQuestion and Usage types`
4. `feat(web): add a fetch client that sends the Clerk token`
5. `feat(web): proxy /api to the local API in dev`
6. `refactor(web): split Clerk loading into headless and UI`
7. `feat(web): read Clerk and Turnstile keys from public config`
8. `feat(web): guard app and admin layouts with Clerk`
9. `refactor(web): load per-user routes in the browser only`
10. `chore(web): rename the static fallback to 200.html`
11. `feat(web): show figures from R2 with their stored sizes`

### Slice 13: Frontend screens (16)
1. `feat(web): connect the account menu to /me and sign out`
2. `feat(web): connect the dashboard`
3. `feat(web): connect the new exam page with Turnstile`
4. `feat(web): load the exam paper from the API`
5. `feat(web): autosave exam progress and save on leave`
6. `feat(web): submit exams and handle time up`
7. `feat(web): connect exam history`
8. `feat(web): connect results with a not-found state`
9. `feat(web): connect review with the real answers`
10. `feat(web): connect progress for the chosen level`
11. `feat(web): connect settings and account deletion`
12. `feat(web): connect the admin overview`
13. `feat(web): page admin question lists from the API`
14. `feat(web): connect question detail, edit and remove`
15. `fix(web): allow five options in the question editor`
16. `feat(web): connect runs and run detail`

### Slice 14: Cleanup and wording (8)
1. `refactor(web): remove mock data and preview helpers`
2. `refactor(web): remove prototype shortcuts and sample notes`
3. `refactor(web): remove verify-email and forgot-password pages`
4. `feat(web): use level names on the landing page`
5. `feat(web): use level names on auth and student pages`
6. `feat(web): use level names on admin pages`
7. `chore(web): keep the app out of search engines`
8. `docs: update AGENTS, PRODUCT and DESIGN for levels`

### Slice 15: Deployment (5)
1. `chore(deploy): add a .dockerignore that keeps out secrets`
2. `chore(deploy): add a Dockerfile that builds web and API`
3. `chore(deploy): add heroku.yml with release-phase migrations`
4. `docs(deploy): add the Heroku, domain and seeding runbook`
5. `chore(ci): run API tests and web checks on GitHub Actions`

**Total for slices 0 to 15: 150 commits.**

### Slice 16 (later, after the LLM provider decision): pipeline ingest (4)
1. `feat(pipeline): define the run file format`
2. `feat(pipeline): import a run, its items and fallbacks`
3. `test(pipeline): cover run import and rate inputs`
4. `docs(pipeline): describe how runs reach Heroku`

The batch pipeline itself (the LLM calls) is a separate effort. Ingest only defines how its results land in the tables of section 5.5, so any script can feed it.

---

## 17. Open questions for the owner

1. **LLM providers for Experiment 2.** Ch 3 ("Choice of LLMs") puts LLM 1 and LLM 2 at different companies. The 2026-11-20 note says Claude only. Runs record the provider and model either way. Decide before any run that counts.
2. **Abandoned exams.** The plan follows Ch 3: questions are marked seen only on submit, and the quota is still charged. Should an abandoned exam also mark its questions seen? That would stop a student from previewing questions and abandoning.
3. **One in-progress exam per user.** The plan enforces it (409 with a "continue or discard" choice). OK?
4. **Timer.** 1 minute per question (the prototype's 60 per 60), not enforced by the server, with auto-submit on time-up. OK, or scale it from each real exam's time per item?
5. **Order.** Question order is shuffled by unit inside each subject, and options are never shuffled. OK?
6. **Passage grouping.** Picking one question at a time can put many passages with one question each into a Reading section. Ch 3 allows it. Prefer whole-passage picking when possible?
7. **Running out.** When a subject runs out of unseen questions (Abstract Reasoning first), the least recently seen questions are reused. OK?
8. **Admin access** comes from `ADMIN_CLERK_IDS`. OK, or use a Clerk role claim?
9. **Clerk production instance** (live key plus DNS records on `oplanaral.tech`) before RQ3 or public use?
10. **Admin figure upload** needs an R2 API token (S3 keys) on Heroku. Create one, or keep figure changes in the loader?
11. **Domain move.** The apex moves from the Cloudflare Workers site to Heroku, and the old `oplan-aral` Worker is deleted (DEPLOY.md section 5). (`web-app/wrangler.toml`, the `deploy` script and `static/_headers` were removed in slice 14; the API sends the noindex and cache headers.) The apex is the canonical host (`CANONICAL_HOST`).
12. **Container stack** (`heroku.yml`) instead of a Procfile and buildpacks. OK?
13. **Clerk bundle size** against the 100 KB per page budget. Use the CDN `clerk.browser.js` (about 86 KB gzipped), and does Clerk count toward the budget?
14. **Account deletion** removes that account's research data. RQ3 test accounts should not be deleted until the analysis is done. Should the API block self-deletion for flagged test accounts?
15. **Paper wording.** The app says "College entrance" while RQ3 rates realism against the UPCAT, and the bank tables in Ch 3 predate the 1,923 + 575 bank. This is a write-up decision.
16. **Explanations** exist for 661 of 2,498 questions. Review shows a "no explanation yet" state. OK for the study?
17. **SDK choice.** SP_PLAN names `clerk-backend-api`; the plan uses PyJWT and httpx (section 10). OK?
