# Figures to R2 (slice 5), written 2026-12-05

`oplan-load --upload-figures [--dry-run]`: after the bank transaction commits, every REFERENCED figure
(bank.figures, FigurePlan) is resized, keyed, HEAD-checked and uploaded, 4 threads.

Modules (all under src/oplan_api/loader/ unless noted):
- images.py: `resize_image(path, max_width=1400)` -> `ResizedImage(data,width,height,sha256,content_type)`; max 1400 px wide,
  never upscaled, EXIF transpose, RGB/RGBA, WebP q85 method=6, no exif/icc. `FigureError(LoaderError)`
  (CLI maps it to exit 1, unlike plain LoaderError = exit 2). `nbytes` property (not `bytes`).
- r2.py: `figure_key(level, source, id, image)` -> `{level}/{source}/{id}-{sha8}.webp` (reuses
  upsert_figures.r2_key; slug + sha validation); `public_url`; `PublicObjectCheck(httpx.Client)` HEAD ->
  True only on 200 (no redirects); network error -> FigureError; `public_check_client()`.
- wrangler.py: `wrangler_command(WRANGLER_BIN)`: WRANGLER_BIN (shlex, may have args) > `wrangler` on PATH >
  `bun x wrangler`. bunx is ALWAYS rewritten to `bun x`: on Windows shutil.which returns `bunx.EXE` and bun
  then fails with 'Script not found "wrangler"'. `WranglerUploader(command, bucket, run)` writes a temp
  file and runs `r2 object put bucket/key --file --content-type --cache-control "public, max-age=31536000,
  immutable" --remote`; non-zero exit -> FigureError with the last 5 output lines.
- figure_upload.py: `process_figure`, `upload_figures(plans, base_url, uploader, exists, record, dry_run,
  workers)` -> UploadReport(uploaded, already_there, failed, not_started); first failure cancels the queue;
  `record` runs on the main thread. `mark_uploaded(conn, done)` sets r2_key/sha256/size/uploaded_at
  (uploaded_at kept while the key is unchanged); `record_each(engine)` commits each row alone.
- services/figures.py: `figure_url(base, r2_key)`, `figure_ref(figure, base_url, alt)` -> schemas.common.FigureRef
  (question figure_alt overrides figure.alt). `FigureRef.variants` (list of FigureVariant url/width/height,
  smallest first, [] when none) comes from `figures.variant_widths` + `variant_key`; paper, review and admin all send it.
- Loader re-runs keep the resized values (upsert_figures keeps derived columns unless source_sha256 changes).
- Phone copies (migration 0030, 2026-12-15): `figures.variant_widths smallint[]` (default '{}', CHECK <=4 entries,
  all >0) lists copies in R2, smallest first. services/figures.py holds `VARIANT_WIDTHS = (480, 960)`,
  `VARIANT_REV = 1` (bump ONLY when the copies' bytes change while the main key stays the same; see below),
  `variant_key(key, w)` -> `...-{sha8}-w480r1.webp`, `variant_widths_for(main_width)` (widths < main width).
  They live in services (not loader/images.py) so the API never imports Pillow. `process_figure` HEAD-checks
  each copy, resizes missing ones from the ORIGINAL (`resize_image(path, w)`) and uploads them BEFORE the main
  object; a main found in R2 still backfills missing copies. FigureDone.variant_widths/copies_uploaded;
  UploadReport.copies_uploaded -> report line "copies uploaded: N" ("copies to upload" on --dry-run).
  `mark_uploaded` writes variant_widths; upsert_figures DERIVED includes it (inserted as []), so a changed
  original resets it. Backfill for existing figures: run `--upload-figures` once per database after deploying
  (the bucket is shared, but each database's rows start at '{}' and then send `variants: []`). Do NOT bump
  VARIANT_REV for new VARIANT_WIDTHS (own key per width) or new WebP settings (new main key, so new copy keys): the rev
  is not in the row, so the old API would link `-r1` copies of rows the new loader rewrote, which are not in R2. Ship a
  bump on its own. In all three cases run the new loader BEFORE the new API goes live. `FigureVariant.height` is computed
  from the main size and can be a pixel off the stored copy. The web app's side (srcset, sizes, prefetch) is in the web-app memory
  `exam-screens`.

Real run: CLOUDFLARE_ACCOUNT_ID=<account id> uv run oplan-load --upload-figures
(api/.env has local DATABASE_URL + BANK_DIR). Bucket oplan-aral-figures, https://figures.oplanaral.tech.
Tests: tests/figure_fakes.py (FakeUploader, make_plans), tests/test_figure_*.py. httpx added as a dependency.
