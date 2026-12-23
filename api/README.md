# Oplan Aral API

The FastAPI backend for Oplan Aral. It lives next to `web-app/` and, in
production, serves both the JSON API (under `/api`) and the built SvelteKit
pages from one origin. The full design is in
[`../docs/BACKEND_PLAN.md`](../docs/BACKEND_PLAN.md).

## Requirements

- Python 3.14 (pinned in `.python-version`)
- [uv](https://docs.astral.sh/uv/)
- Docker Desktop (for the local Postgres 17)

## Local setup

From this folder (`api/`):

```sh
uv sync                     # makes .venv and installs the app plus dev tools
cp .env.example .env        # then fill in what you need; .env is gitignored
docker compose up -d --wait # Postgres 17 on 127.0.0.1:5434 (compose.yaml)
uv run alembic upgrade head # bring the dev database up to date
uv run uvicorn oplan_api.main:create_app --factory --reload
```

The API listens on <http://localhost:8000>. Check it with
<http://localhost:8000/api/health>, which answers 503 with `"db": "down"`
while the database is unreachable. Outside production, the interactive docs
are at <http://localhost:8000/api/docs>.

## Database

`compose.yaml` runs Postgres 17 with two databases: `oplan` for development
and `oplan_test` for the tests (made by `docker/initdb/01-test-db.sql` the
first time the container starts with an empty volume). The port is 5434 so it
does not clash with a Postgres installed on the machine; set `POSTGRES_PORT`
to change it. Use `127.0.0.1` rather than `localhost` in database URLs: on
Windows, `localhost` tries IPv6 first and can stall until the connect timeout.

```sh
docker compose up -d --wait     # start (waits until it is ready)
docker compose stop             # stop, keeping the data
docker compose down -v          # remove it and its data (the next start re-creates oplan_test)
```

`DATABASE_URL` may be in Heroku's `postgres://` form; the app, Alembic and the
loader all rewrite it to `postgresql+psycopg://`, and production adds
`sslmode=require`. Migrations live in `migrations/versions/` and are written
by hand, one concern per file, with readable ids:

```sh
uv run alembic revision --rev-id 0001 -m "levels subjects"
uv run alembic upgrade head
uv run alembic downgrade -1
uv run alembic check            # models and migrations agree
```

## Loading the question bank

The bank stays outside this public repo. `oplan-load` reads it from
`BANK_DIR` (or `--bank`) and upserts it into whatever `DATABASE_URL` points to:

```sh
uv run oplan-load --dry-run          # read, check and write, print the report, roll back
uv run oplan-load                    # the same, committed in one transaction
uv run oplan-load --only college     # one level (the other level is never retired)
uv run oplan-load --force-edited     # overwrite questions an admin has edited
```

It reads the files listed in `src/oplan_api/loader/manifest.py` (a
`bank.toml` in `BANK_DIR` replaces that list), checks every key, option,
topic, passage, depends_on link and figure file, and stops before writing if
anything fails. Questions with letter-only options and no figure are stored
as `inactive`. Questions no longer in the files are set `inactive` with the
reason `missing from bank`, never deleted. Running it twice writes nothing the
second time. A database host other than this machine gets `sslmode=require`.

## Configuration

Settings come from environment variables. When they exist, the repo-root
`.env` (which already holds the Turnstile keys) and then `api/.env` are read
too; a real environment variable wins over both, and an empty value counts as
unset. `.env.example` lists every name with no secret values. Never commit a
`.env` file or paste a key into a tracked file: this repo is public.

`POST /api/exams` confirms a Turnstile token with Cloudflare before it does any
database work. It accepts only tokens made for the `start-exam` action on a host
in `TURNSTILE_ALLOWED_HOSTNAMES`; when a check fails, the API logs the reason
(never the token) at `info` level.

Outside production (`APP_ENV` is not `production`), the API also accepts
Cloudflare's [test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/):
the web app's dev server renders the widget with the always-pass test site key
(the real one may not allow `localhost`), and the API confirms the dummy token
it hands out with the always-pass test secret, skipping the hostname and action
checks that a test answer cannot pass. In production the dummy token goes to the
real secret like any other token and is refused.

## Learn

The Learn tab's part of the API. The design is in
[`../docs/LEARN_PLAN.md`](../docs/LEARN_PLAN.md); the tables, wire format and
rules are in sections 5.8 and 8.4 of the backend plan.

| Route                          | What it does                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `GET /api/learn?level=`        | The Learn tab: streak, today's tasks, every topic's level (`routers/insights.py`) |
| `GET /api/learn/review?level=` | Today's Daily review, at most 15 questions                                        |
| `POST /api/learn/quick-5`      | Five new questions of one topic, charged to the daily limit                       |
| `POST /api/learn/sync`         | Saves the answers and finishes the phone sends in the background                  |

- **Answers:** Learn sends keys with its questions. An exam or practice paper
  never does, except for practice answers already locked with Check. So a
  question in the student's open exam must never come up in Learn
  (`services/learn/questions.py`, `showable_ids`).
- **Tables:** `review_items`, `quick_sets`, `learn_answers` and `learn_finishes`,
  plus `users.exam_date` and `users.buzz` (migration `0031`). Migration `0032`
  fills the review lists from past exams. Learn never writes the exam tables.
- **One lock per student:** a sync, a new Quick 5, an exam start and a submit
  all call `lock_user` (`services/user_lock.py`) before they lock or change
  anything else. Its docstring has the full lock order. A new route that changes
  Learn data must do the same.
- **Resending is safe:** every answer and finish has an id made on the phone, and
  a repeat changes nothing.
- Levels, the streak and the day's tasks are worked out on read, not saved.

## Tests and lint

Database tests need the compose Postgres running. They use `oplan_test` (or
`TEST_DATABASE_URL`, which must name a `*_test` database): its schema is rebuilt
with `alembic upgrade head` once per run, and each test runs in a transaction
that is rolled back afterwards. If the database is down those tests are
skipped; `OPLAN_REQUIRE_DB=1` makes that a failure instead (for CI).

```sh
uv run pytest               # tests use made-up data only, never the real bank
uv run ruff check .         # lint
uv run ruff format .        # format (use --check in CI)
```

## Layout

```
src/oplan_api/
  main.py        create_app(): routers, middleware, error handlers
  config.py      Settings, read from the environment
  db.py          engine, sessions, get_db / DbSession, DATABASE_URL normalizing
  models/        SQLAlchemy ORM models, one module per area
  loader/        the offline bank loader (oplan-load)
  errors.py      AppError and the JSON error envelope
  schemas/       Pydantic models, camelCase on the wire (ApiModel)
  routers/       one module per area: health, public, me, exams (list, plan,
                 start), taking (paper, progress, abandon), results (submit,
                 result, review), insights (dashboard, progress, Learn tab),
                 learn (review, Quick 5, sync), reports (a student reports a
                 question of their own submitted exam) and admin/ (the
                 researcher's pages, report queue included)
  services/      business logic with no HTTP types; exam building is
                 pool -> planner (split) -> units -> selection -> ordering,
                 tied together in builder.py and saved by exam_create.py;
                 records.py builds ExamRecords, and paper.py never sends
                 keys or explanations; learn/ is the Learn tab (ladder,
                 review list, Quick 5, sync, levels, streak)
migrations/      Alembic environment and hand-written revisions
docker/initdb/   SQL run on the compose Postgres's first start
tests/           pytest
```

Every error response has the shape
`{"code": "not_found", "message": "Plain sentence", "details": {}}`.
