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

## Configuration

Settings come from environment variables. When they exist, the repo-root
`.env` (which already holds the Turnstile keys) and then `api/.env` are read
too; a real environment variable wins over both, and an empty value counts as
unset. `.env.example` lists every name with no secret values. Never commit a
`.env` file or paste a key into a tracked file: this repo is public.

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
  models/        SQLAlchemy ORM models (Base so far)
  errors.py      AppError and the JSON error envelope
  schemas/       Pydantic models, camelCase on the wire (ApiModel)
  routers/       one module per area (health so far)
migrations/      Alembic environment and hand-written revisions
docker/initdb/   SQL run on the compose Postgres's first start
tests/           pytest
```

Every error response has the shape
`{"code": "not_found", "message": "Plain sentence", "details": {}}`.
