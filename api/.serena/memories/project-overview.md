# api/ (Oplan Aral backend) overview

Source of truth: ../docs/BACKEND_PLAN.md (section 16 = slice/commit list).
State: Slice 1 (API skeleton) written 2026-12-05.

- uv project, Python 3.14, package `oplan_api` under src/ (uv_build backend).
- Run: `uv run uvicorn oplan_api.main:create_app --factory --reload` (factory mode, no module-level `app`).
- Tests: `uv run pytest`; lint: `uv run ruff check .` / `uv run ruff format --check .`.
- config.py: `Settings` (pydantic-settings) reads env + repo-root .env then api/.env; `env_ignore_empty=True`;
  comma lists via `NoDecode` + validator; secrets are `SecretStr`; Turnstile secret var is `TURNSTILE_SECRET_KEY`.
  `get_settings()` is lru_cached; tests build `Settings(_env_file=None, ...)` via tests/conftest.py `make_settings`.
- errors.py: `AppError(status, code, message?, details?, headers?)`; `register_error_handlers(app)` maps AppError,
  RequestValidationError (422 `validation`, input/ctx stripped), Starlette HTTPException (status -> code map) and
  unhandled exceptions (500 `internal`) to `{code, message, details}` (schemas/common.py `ErrorBody`).
- schemas/base.py: `ApiModel` (to_camel aliases, serialize_by_alias, validate by name or alias, from_attributes, extra=forbid).
- main.py: `create_app(settings=None)`; docs at /api/docs only outside production; CORS only outside production.
- routers/health.py: GET /api/health -> {status, version} (db field to come with slice 2).
- Test client uses `httpx2` (Starlette 1.10 deprecates httpx for TestClient).

Slice 2 (local Postgres + DB plumbing) written 2026-12-05 (NOT committed: commits were denied by the
permission classifier for subagents; slice 1 is also uncommitted).
- compose.yaml: postgres:17-alpine on 127.0.0.1:${POSTGRES_PORT:-5434} (5432/5433 are taken by native
  Postgres installs). Throwaway login oplan/oplan. docker/initdb/01-test-db.sql makes `oplan_test`.
  Healthcheck uses `pg_isready -h 127.0.0.1` (socket check passes too early during first-start init).
- Use 127.0.0.1, never `localhost`, in DB URLs: on this Windows box `localhost` tries ::1 first and hangs.
- db.py: `normalize_database_url(url, require_ssl=)` (postgres:// -> postgresql+psycopg, sslmode=require
  in production; errors never echo the URL), `database_url(settings)`, `create_db_engine` (pre_ping,
  connect_timeout 10), `init_db(app, settings)` sets app.state.db_engine/session_factory (None without
  DATABASE_URL), `dispose_db` (lifespan), `get_db` (503 `unavailable` when unset), `DbSession` alias.
- models/base.py: `Base` with Postgres-style naming convention (`<table>_<cols>_key/_fkey/_idx/_pkey`).
  models/__init__.py must import every model module so Base.metadata is complete for `alembic check`.
- Alembic: alembic.ini (file_template `%(rev)s_%(slug)s`, ruff post-write hooks), migrations/env.py
  takes config.attributes["connection"] (tests) > sqlalchemy.url main option > settings DATABASE_URL.
  `attributes["configure_logger"]=False` skips fileConfig. versions/ is empty (.gitkeep) until slice 3.
- tests/conftest.py: `db_url`/`db_engine` (session; drops+recreates schema public then upgrade head;
  skips if DB down unless OPLAN_REQUIRE_DB=1; TEST_DATABASE_URL must end in _test), `db_connection`
  (outer txn rolled back), `db_session` (join_transaction_mode="create_savepoint"), `db_app`/`db_client`
  (get_db overridden). Helpers: `make_settings`, `alembic_config(connection=None)`.
  Autouse `_isolate_settings_env` deletes every Settings env var (except TEST_DATABASE_URL) per test,
  because `Settings(_env_file=None)` still reads os.environ. TEST_DATABASE_URL is read from os.environ
  only (never from .env files).
- Health: `{status, db: ok|down, version}`, 503 when the DB does not answer (dependency `database_answers`).

Slice 3 (schema) written 2026-12-05. Slices 1-2 were later committed (HEAD 50a18ac) but WITHOUT
models/base.py + models/__init__.py; slice 3 is uncommitted (subagent commits denied).
- migrations/versions/0001..0016 (rev ids "0001".."0016", files 0001_levels_subjects.py ...), written
  with op.create_table. Ops pick up Base's naming convention (target_metadata), so constraints are
  unnamed except CHECKs, which get a short name ("slug" -> levels_slug_check). Explicit index names
  (questions_pick_idx, exams_one_in_progress, ...) are kept as in the plan.
- 0001 seeds levels (college/high_school) and 8 subjects; abstract is figure-only, not generatable.
- Models: catalog.py (Level, Subject, Topic, Source, Section), bank.py (Figure, Passage, Question;
  imports `text as sql_text` because Passage has a `text` column), users.py (User, UsageDay,
  QUESTION_COUNTS), exams.py (Exam, ExamSection, ExamItem, Answer), results.py (ExamSubjectScore,
  ExamTopicResult, SeenQuestion), generation.py (GenerationRun, GenerationItem, Fallback, RunBankItem,
  HUMAN_LABELS), audit.py (AuditLog). Columns only, no relationship() yet. Passage.origin/run_id come
  from 0014.
- `alembic check` ignores CHECK constraints and partial-index WHERE clauses; tests/test_migrations.py
  covers them by create_all() into a scratch schema and comparing pg_get_constraintdef/indexdef.
  It also walks every revision down and up. Any new migration must keep ids sequential (0017...).
- tests/factories.py: seeded_subject, make_topic, make_question, make_user, make_exam, add_section,
  add_item, next_id (made-up data only). Schema constraint tests: tests/test_schema_*.py.
