# One image for Heroku: FastAPI serves the JSON API under /api and the built SvelteKit
# pages from the same origin (docs/BACKEND_PLAN.md, section 13; runbook in docs/DEPLOY.md).
# No key or secret is baked in: the app reads everything from config vars at runtime, and
# the API writes the public keys into every page it serves (an inline oplan-public-config
# block; GET /api/public-config has the same JSON for the dev server).

# --- 1. Build the web app (static pages) ------------------------------------------------
FROM oven/bun:1.3 AS web
WORKDIR /web
# Install first, so a code-only change reuses the cached dependency layer.
COPY web-app/package.json web-app/bun.lock web-app/.npmrc ./
RUN bun install --frozen-lockfile
COPY web-app/ ./
RUN bun run build

# --- 2. Install the API and its dependencies into /app/.venv ----------------------------
FROM python:3.14-slim AS api-build
COPY --from=ghcr.io/astral-sh/uv:0.11 /uv /usr/local/bin/uv
# Use the image's Python (never download one), compile bytecode now so the runtime user
# needs no write access, and copy files out of uv's cache (the cache is not kept).
ENV UV_PYTHON_DOWNLOADS=0 UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_NO_CACHE=1
WORKDIR /app
COPY api/pyproject.toml api/uv.lock api/.python-version ./
RUN uv sync --frozen --no-dev --no-install-project
COPY api/ ./
RUN uv sync --frozen --no-dev

# --- 3. Runtime: Python, the API and the built pages, no build tools --------------------
FROM python:3.14-slim
# A plain user: Heroku never runs containers as root, and local runs should not either.
RUN useradd --system --no-create-home --shell /usr/sbin/nologin app
WORKDIR /app
COPY --from=api-build /app /app
COPY --from=web /web/build /app/static
# APP_ENV defaults to production (no API docs, no CORS, sslmode=require for Postgres);
# a local run can override it.
ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    APP_ENV=production \
    STATIC_DIR=/app/static
USER app
# Heroku sets $PORT. main.py has no module-level app, so uvicorn uses the factory form.
# --proxy-headers trusts Heroku's router for the client IP and https scheme. `exec` hands
# uvicorn the shell's PID, so Heroku's SIGTERM reaches it and it shuts down cleanly.
# --log-level passes LOG_LEVEL (lower-cased, as uvicorn wants) to uvicorn's own loggers,
# access lines included, which do not inherit the level main.py sets on the root logger.
CMD ["sh", "-c", "exec uvicorn oplan_api.main:create_app --factory --host 0.0.0.0 --port \"${PORT:-8000}\" --workers \"${WEB_CONCURRENCY:-2}\" --log-level \"$(printf %s \"${LOG_LEVEL:-info}\" | tr A-Z a-z)\" --proxy-headers --forwarded-allow-ips '*'"]
