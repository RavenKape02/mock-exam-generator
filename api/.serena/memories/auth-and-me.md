# Public endpoints, auth, current user, data export (updated 2026-12-15, Track 6)

- deps.py: `AppSettings` dependency (request.app.state.settings).
- routers/public.py: GET /api/public-config (PublicConfig, Cache-Control public, max-age=300),
  GET /api/catalog (services/catalog.py `load_catalog`: 3 queries, active topics only, closed levels listed).
- auth/clerk.py: `issuer_from_publishable_key` (ValueError never echoes the key), `resolve_issuer`
  (CLERK_ISSUER wins), `ClerkVerifier(issuer, leeway_seconds, authorized_parties, key_resolver)`
  -> `ClerkSession(user_id, session_id, authorized_party)`; RS256 only, require exp/nbf/iat/sub/iss,
  sub must match ^user_[A-Za-z0-9]+$, azp (if present) must be in CLERK_AUTHORIZED_PARTIES (trailing
  slash ignored). `InvalidTokenError` -> 401, `AuthUnavailableError` (JWKS fetch failed) -> 503.
  `jwks_key_resolver` = PyJWKClient(<issuer>/.well-known/jwks.json, lifespan 3600).
  `build_verifier(settings)` is called in create_app -> app.state.clerk_verifier (None = 503 on auth routes).
  A malformed CLERK_PUBLISHABLE_KEY makes create_app raise (fail fast).
- auth/deps.py: `bearer_token`, `clerk_verifier`, `clerk_session`, `current_user` (pg upsert; bumps
  last_active_at only if >5 min old; commits), `CurrentUser`, `is_admin`, `require_admin`, `AdminUser`.
  401 responses carry WWW-Authenticate: Bearer.
- http_client.py: shared httpx.Client on app.state.http_client (cached certifi TLS context; closed in
  lifespan), `HttpClient` dependency. Tests replace app.state.http_client with a MockTransport client.
- services/timeutil.py (`utc_now`, `local_day`, `next_reset`), services/usage.py (`questions_used`,
  `usage_for` -> schemas/usage.py `Usage`). The atomic charge is Slice 7.
- routers/me.py: GET /api/me (examCount = done exams only), PATCH /api/me/settings (SettingsPatch:
  explicit null refused, StrictBool), GET /api/me/export (below), DELETE /api/me (body {confirm:"DELETE"};
  403 `study_account` before any write when `is_test_account`, re-read `FOR UPDATE` so a mark set at the same moment counts; delete rows + tombstone + flush, call Clerk via
  services/clerk_admin.py `delete_clerk_user`, rollback + 502 clerk_failed on failure; Clerk 404 counts as
  deleted). `STUDY_ACCOUNT_MESSAGE` repeats the address in web-app `lib/data/contact.ts`: change both together.
  A participant who asks by email: an admin unmarks the account on the Students page, then the student
  deletes it in Settings. schemas/me.py has `QuestionCount` Literal (test keeps it equal to
  models.users.QUESTION_COUNTS).
- "Download my data": routers/me.py `export_me` -> services/my_data.py `build_my_data(db, user, tz, now)` ->
  schemas/my_data.py `MyData` (its own file: schemas/exams.py imports schemas/me.py, so putting it there would
  be a circular import). Sent as an attachment named by the Manila day, `Cache-Control: no-store`, no rate limit.
  Lists: exams (ExamRecord + answers), discardedExams (their setup only: source, topic,
  fromExam, perSubject, timed…), usage, seenQuestions, savedQuestions, reports (all of
  them; Settings shows 50). Rules, each with a test in tests/test_me_export.py:
  - only the caller's rows, for admins too;
  - questions by id only: no text, options, right answers or explanations;
  - `answers` only for exams with status done, from the status read first. Practice Check writes graded rows
    while an exam is in progress, so a looser rule would give away its keys;
  - `resolutionNote` goes through `services/reports.shown_note()`: admin-only notes, and notes on an exam not
    submitted, are null.
  The admin audit log is left out. A new table about a student needs: a list here, a line on the privacy page
  (tests/test_legal_pages.py fails without it) and the TypeScript types in web-app `lib/api/me.ts`.
- tests/tokens.py `TokenFactory` (RSA key per run, `mint`, `headers`, `verifier`); conftest fixtures
  `tokens` (session), `auth_app`, `auth_client`. Tests: test_public_config, test_auth, test_timeutil,
  test_usage_read, test_catalog, test_me, test_me_export.
- Tests that read web-app source, so a web-only change can fail the API suite: test_legal_pages (privacy and
  terms), test_source_credits (lib/data/sources.ts against loader/manifest.py), test_link_preview (app.html and
  og-image.png).
