# Serving the web app (slice 11, 2026-12-05)

- static.py: `StaticSite(root, fallback)` is set as `app.router.default` by `mount_static(app, settings)`
  (last line of create_app), so it only sees requests no API route matched (wrong method on an API
  route stays 405). GET/HEAD outside /api: exact file -> `<path>.html` -> `/`=index.html ->
  /app*,/admin* = 200.html with 200 -> else 200.html with 404. Unknown /api, non-GET, or no
  200.html/index.html -> original not_found (JSON 404). Paths resolved + `is_relative_to(root)`.
- Fixed MEDIA_TYPES map (Windows registry can map .js to text/plain; nosniff would break scripts).
- Cache-Control: `_app/immutable/*` = 1 year immutable; everything else `no-cache`.
- HTML pages (2026-12-06): head gets the public config as an inline
  `<script type="application/json" id="oplan-public-config">` (web-app public-config.ts reads it;
  GET /api/public-config is the dev-server fallback). Clerk sections (app, admin, login, signup)
  with status 200 also get `<link rel=preconnect>` to Clerk's FAPI + `<link rel=preload as=script
  crossorigin>` for clerk-js (and the UI bundle on login/signup), paths from the build's
  `clerk-scripts.json` (web-app src/lib/auth/clerk-scripts.ts). No Link header any more.
- Each (page file, head) is filled once (read via run_in_threadpool) and kept in `StaticSite.pages`
  with a weak ETag (sha256; weak because GZip re-encodes). If-None-Match match -> 304, except the
  404 shell, which is always sent whole. Other files go through FileResponse.
- main.py: GZipMiddleware(minimum_size=GZIP_MINIMUM_BYTES=1024), then SecurityHeadersMiddleware
  (security_headers.py, pure ASGI, setdefault of X-Robots-Tag noindex/nofollow, nosniff,
  Referrer-Policy strict-origin-when-cross-origin) added last = outermost.
- config: `static_dir` default `DEFAULT_STATIC_DIR` (repo web-app/build); relative STATIC_DIR is
  resolved from api/. Missing folder -> warning, nothing mounted.
- tests: conftest `make_settings` defaults `static_dir=None`; tests/test_static.py and
  tests/test_security_headers.py build fake builds in tmp_path.
