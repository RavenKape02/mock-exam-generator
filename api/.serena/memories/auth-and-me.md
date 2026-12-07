# Slice 6: public endpoints, auth, current user (written 2026-12-05, NOT committed: subagent commits denied)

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
  explicit null refused, StrictBool), DELETE /api/me (body {confirm:"DELETE"}; delete rows + flush,
  call Clerk via services/clerk_admin.py `delete_clerk_user`, rollback + 502 clerk_failed on failure;
  Clerk 404 counts as deleted). schemas/me.py has `QuestionCount` Literal (test keeps it equal to
  models.users.QUESTION_COUNTS).
- tests/tokens.py `TokenFactory` (RSA key per run, `mint`, `headers`, `verifier`); conftest fixtures
  `tokens` (session), `auth_app`, `auth_client`. Tests: test_public_config, test_auth, test_timeutil,
  test_usage_read, test_catalog, test_me.
