# Deploying Oplan Aral

Runbook for the production app: one Heroku app serves the API and the built pages from
`https://oplanaral.tech`. Design and reasons: [BACKEND_PLAN.md](BACKEND_PLAN.md),
sections 12 and 13.

This file names config vars only. Never paste a key or a database URL into this repo,
an issue or a commit message (the GitHub repo is public).

## What runs where

| Piece | Where |
| --- | --- |
| API + pages | Heroku app `oplanaral`, US region, container stack, one Basic web dyno |
| Database | Heroku Postgres Essential-0 (sets `DATABASE_URL`) |
| Image | `Dockerfile` at the repo root: bun builds `web-app/`, uv installs `api/`, uvicorn serves both |
| Migrations | `heroku.yml` release phase: `alembic upgrade head` on every deploy |
| Figures | R2 bucket `oplan-aral-figures`, served at `https://figures.oplanaral.tech` |
| DNS | Cloudflare (`oplanaral.tech`) |
| Auth | Clerk production instance on `oplanaral.tech` |
| Bot check | Cloudflare Turnstile widget |

## 1. Create the app (once)

```sh
heroku create oplanaral --region us --stack container
heroku addons:create heroku-postgresql:essential-0 -a oplanaral
```

The dyno size is set after the first deploy (section 3): until then the app has no `web`
process type, so `heroku ps:type` has nothing to change.

## 2. Config vars

Set them in the Heroku dashboard (Settings, Reveal Config Vars) or with
`heroku config:set NAME=value -a oplanaral`. The dashboard keeps secrets out of your
shell history. `DATABASE_URL` and `PORT` are set by Heroku; do not set them.

| Name | Value |
| --- | --- |
| `APP_ENV` | `production` (the image defaults to it; set it anyway so it shows in the dashboard) |
| `CLERK_PUBLISHABLE_KEY` | the production instance's publishable key (`pk_live_...`, see section 6) |
| `CLERK_SECRET_KEY` | the production instance's secret key |
| `CLERK_AUTHORIZED_PARTIES` | `https://oplanaral.tech,https://www.oplanaral.tech` |
| `ADMIN_CLERK_IDS` | comma list of **production** Clerk user ids (they differ from the dev instance's ids) |
| `TURNSTILE_SITE_KEY` | the Turnstile widget's site key |
| `TURNSTILE_SECRET_KEY` | the Turnstile widget's secret key |
| `TURNSTILE_ALLOWED_HOSTNAMES` | `oplanaral.tech,www.oplanaral.tech` |
| `FIGURES_BASE_URL` | `https://figures.oplanaral.tech` |
| `CANONICAL_HOST` | `oplanaral.tech` (requests for `www.oplanaral.tech` get a 308 to it) |

Optional, with their defaults: `LOG_LEVEL` (`info`), `WEB_CONCURRENCY` (`2`; the Basic
dyno has 512 MB), `DB_POOL_SIZE` (`3`), `DB_MAX_OVERFLOW` (`2`), `DAILY_LIMIT` (`1200`),
`MINUTES_PER_QUESTION` (`1.0`), `TIMEZONE` (`Asia/Manila`), `RUNS_PLANNED` (`100`).

Each worker has its own pool, so `WEB_CONCURRENCY` x (`DB_POOL_SIZE` + `DB_MAX_OVERFLOW`)
plus about 3 (the release phase, the loader, `heroku pg:psql`) must stay at or below
Essential-0's 20 connections, with room for an old dyno's idle pool during a restart. The
defaults use 10. A request that waits 10 s for a free connection gets 503.

Not needed on Heroku: `STATIC_DIR` (the image sets it), `CORS_ORIGINS` (CORS is off in
production), `CLERK_ISSUER` (derived from the publishable key), and the loader's
`BANK_DIR`, `R2_BUCKET`, `WRANGLER_BIN`.

The pages need no build-time keys. The API writes the Clerk and Turnstile keys into each
page it serves (an inline `oplan-public-config` JSON block, read before Clerk starts) and
preloads Clerk's scripts in the pages that use them, so the same image works with any
config. `GET /api/public-config` returns the same JSON, for the dev server's pages.

## 3. Deploy

```sh
git push heroku feat/backend:main
```

Heroku builds the image, runs the release phase (`alembic upgrade head`), then starts the
web dyno. A failed migration fails the release, and the old release keeps serving.

After the first deploy only, put the web dyno on Basic:

```sh
heroku ps:type web=basic -a oplanaral
```

Check it:

```sh
heroku releases -a oplanaral                 # the newest release should say "Deploy"
heroku logs --tail -a oplanaral
heroku apps:info -a oplanaral                # "Web URL": oplanaral-<suffix>.herokuapp.com
curl https://<web url host>/api/health       # {"status":"ok","db":"ok",...}
```

New Heroku apps get a random suffix in their `herokuapp.com` host, so read it from
`heroku apps:info` rather than guessing `oplanaral.herokuapp.com`. Until the custom domain
is live, only the health check and the static pages are worth testing there: Clerk
production and Turnstile accept `oplanaral.tech` only.

Roll back with `heroku releases:rollback -a oplanaral`. A rollback does not undo
migrations. It also runs the release phase of the old image, which fails when the
database is at a migration that image does not have ("Can't locate revision"), and the
newer release keeps serving. So if the bad release added a migration, fix the code and
deploy again.

### The Learn release (migrations 0031 and 0032)

- Nothing to set up: no new config vars, and the bank needs no reload.
- Both migrations run in one transaction. `0031` adds two columns to `users` and holds that
  table until `0032` has filled the review lists, so signed-in requests wait meanwhile.
  Deploy at a quiet hour.
- A lock it cannot get in 5 seconds fails the release and changes nothing. Try again with
  `heroku releases:retry -a oplanaral`.
- `0032` runs once. An exam submitted between it and the start of the new dyno adds nothing
  to that student's Daily review.
- Do not downgrade below `0031` once students use Learn: it deletes their reviews, answers,
  finished lessons and exam dates.
- Check the lists were filled (0 is right only if nobody had a wrong answer yet):

```sh
heroku pg:psql -a oplanaral -c "SELECT count(DISTINCT user_id), count(*) FROM review_items"
```

## 4. Seed the database from the laptop

The bank stays on the laptop (`../Paper/Question Bank`), so the loader runs there and
writes straight to Heroku's database. Run it after the first deploy, so the release phase
has already made the tables. Do not use `heroku pg:push`: it needs an empty target and
would copy local test users and exams.

From `api/`, bash:

```sh
DATABASE_URL="$(heroku config:get DATABASE_URL -a oplanaral)" uv run oplan-load --bank "$BANK_DIR" --dry-run
DATABASE_URL="$(heroku config:get DATABASE_URL -a oplanaral)" uv run oplan-load --bank "$BANK_DIR" --upload-figures
```

PowerShell:

```powershell
$env:DATABASE_URL = heroku config:get DATABASE_URL -a oplanaral
uv run oplan-load --bank $env:BANK_DIR --dry-run
uv run oplan-load --bank $env:BANK_DIR --upload-figures
Remove-Item Env:DATABASE_URL
```

A real environment variable wins over `api/.env`, so this cannot hit the local database
by mistake. The loader adds `sslmode=require` for any host other than this machine. Read
the dry-run report (counts per level, subject and topic) before the real run.

**Always pass `--upload-figures` for the real run**, even when every figure is already in
R2. That step is what sets `figures.uploaded_at` in the database it points to, and exams
never pick a question whose figure has no `uploaded_at`. Figures already in the bucket
(a `HEAD` on `FIGURES_BASE_URL` answers 200) are only recorded, not uploaded again, so
the second database costs no uploads. Anything still to upload needs wrangler logged in
(and `CLOUDFLARE_ACCOUNT_ID` set if wrangler asks which account).

## 5. Custom domain on Cloudflare

1. `heroku domains:add oplanaral.tech -a oplanaral` and
   `heroku domains:add www.oplanaral.tech -a oplanaral`. Note each DNS target
   (`*.herokudns.com`).
2. In Cloudflare, delete the old Workers static site, Worker `oplan-aral` (Workers & Pages,
   the Worker, Settings, Delete; or `wrangler delete --name oplan-aral`). Detaching the
   domain is not enough: the Worker would keep serving the old prototype, with its sample
   questions and figures, at its `workers.dev` address. Its config file is no longer in this
   repo.
3. Add `CNAME @ -> <apex target>` (Cloudflare flattens it at the apex) and
   `CNAME www -> <www target>`, both **DNS only** (grey cloud) for now.
4. `heroku certs:auto:enable -a oplanaral`, then wait until `heroku certs:auto -a oplanaral`
   shows both domains as issued.
5. Optional: switch both records to proxied, with SSL/TLS mode **Full (strict)**.
6. The apex is the canonical host. The app itself redirects `www` to it (`CANONICAL_HOST`,
   section 2) and plain `http://` to `https://` (Heroku's router sets `X-Forwarded-Proto`),
   and sends `Strict-Transport-Security` in production, so this works with DNS-only
   records. A Cloudflare redirect rule would only run on proxied records (step 5).
7. Leave `figures.oplanaral.tech` on R2 (section 8).

## 6. Clerk production instance

1. In the Clerk dashboard (app "Oplan Aral"), create the production instance with the
   domain `oplanaral.tech`.
2. Clerk lists the DNS records it needs (Domains page): CNAMEs for the Frontend API
   (`clerk`), the account portal (`accounts`) and email (`clkmail` and the two
   `_domainkey` records). Add each one in Cloudflare exactly as shown, all **DNS only**:
   Clerk's checks and certificates fail behind Cloudflare's proxy.
3. Wait for every record to verify, then deploy the certificates from the same page.
4. Copy the production publishable and secret keys into `CLERK_PUBLISHABLE_KEY` and
   `CLERK_SECRET_KEY` on Heroku (section 2). The API derives the token issuer
   (`https://clerk.oplanaral.tech`) from the publishable key.
5. Turn on the same sign-in methods as the dev instance. The app sends people to `/login`
   and `/signup`.
6. Sign up on `https://oplanaral.tech`, copy your user id from the production Users page
   into `ADMIN_CLERK_IDS`, and confirm `/admin` opens. Dev-instance users and ids do not
   carry over.

The dev instance and its keys stay in `api/.env` and `web-app/.env.local` for local work.

## 7. Turnstile hostnames

In Cloudflare, Turnstile, open the widget whose keys are on Heroku and add
`oplanaral.tech` and `www.oplanaral.tech` to its hostnames (keep `localhost` there if the
same widget is used in dev). `TURNSTILE_ALLOWED_HOSTNAMES` must list the same production
hosts, because the API rejects a token issued for any other host.

## 8. Figures at figures.oplanaral.tech

In Cloudflare, R2, bucket `oplan-aral-figures`, Settings, Custom Domains: connect
`figures.oplanaral.tech` if it is not there yet (Cloudflare adds the DNS record).
Check one uploaded key:

```sh
curl -I https://figures.oplanaral.tech/<level>/<source>/<file>-<sha8>.webp
```

It should answer 200 with `Cache-Control: public, max-age=31536000, immutable`. Figures
never pass through the dyno.

## 9. After each deploy

- `https://oplanaral.tech/api/health` answers 200 with `"db": "ok"`.
- The landing page loads; a reload on `/app/...` stays on the page (SPA fallback).
- Log in, start a short exam (Turnstile shows and passes), answer, submit, see results.
- Figures load from `figures.oplanaral.tech`.
- The Learn tab opens; finish one short lesson, go back to Learn, and it is marked as done.
- `/api/docs` is a 404 (docs are off in production).
- If `og-image.png` or a page's preview text changed: in Facebook's Sharing Debugger, check `/` and
  `/terms`, then press "Scrape again" (Facebook keeps old cards).

## Local check of the image

From the repo root, with the compose Postgres running (`docker compose up -d --wait` in
`api/`):

```sh
docker build -t oplanaral:local .
docker exec oplan-aral-db-1 psql -U oplan -d oplan -c "CREATE DATABASE oplan_docker_check OWNER oplan"
# The release phase. The local Postgres has no TLS, so the URL turns sslmode off.
docker run --rm --network oplan-aral_default \
  -e DATABASE_URL='postgres://oplan:oplan@db:5432/oplan_docker_check?sslmode=disable' \
  oplanaral:local alembic upgrade head
docker run --rm --network oplan-aral_default -p 127.0.0.1:9123:9123 -e PORT=9123 \
  -e DATABASE_URL='postgres://oplan:oplan@db:5432/oplan_docker_check?sslmode=disable' \
  oplanaral:local
curl http://127.0.0.1:9123/api/health
```

Drop the scratch database afterwards with `DROP DATABASE oplan_docker_check`.
