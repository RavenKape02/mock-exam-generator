# Bank loader (slice 4), written 2026-12-05 — UNCOMMITTED (subagent git commit denied by classifier)

Console script `oplan-load` = `oplan_api.loader.__main__:main` (also `python -m oplan_api.loader`).
Flags: --bank DIR (else BANK_DIR), --dry-run, --force-edited, --only college|high_school.
(--upload-figures is slice 5.) Exit 0 ok, 1 validation/db failure, 2 usage (no bank dir / no DATABASE_URL).
`loader_database_url` adds sslmode=require for any non-local host.

Pipeline (loader/pipeline.py): prepare_bank(bank_dir, manifest) = read_bank -> normalize_files ->
check_bank (raises BankValidationError(problems)) -> mark_inactive -> plan_figures. No DB until
write_bank(conn, bank, force_edited) which never commits (CLI owns one transaction; dry-run rolls back).
write_bank order: upsert_catalog (reads seeded levels/subjects; topics, sources, sections, passages;
deactivates topics no file lists) -> upsert_figures -> upsert_questions (parents_first order) ->
retire_missing (only loaded subjects; skips removed/flagged) -> report.bank_counts.

Modules: manifest.py (default manifest + bank.toml override, Manifest.only), shapes.py (BankFile,
BankQuestion, FigureUse, APP_SUBJECT_SLUGS), jsonfields.py (typed getters), read_college.py,
read_hs.py, reading.py, normalize.py (college stems saying "underlin" -> **x** to <u>x</u>),
validate.py, inactive.py, sqlupsert.py (generic upsert: ON CONFLICT DO UPDATE ... WHERE any column
IS DISTINCT FROM -> re-run is a no-op; counts via RETURNING xmax=0; chunked 500), upsert_catalog.py,
upsert_figures.py, upsert_questions.py, retire.py, report.py.

Gotchas:
- No expanding IN params inside the executemany upsert (use OR chains) — SQLAlchemy refuses.
- Figures before upload: row describes ORIGINAL file (Pillow reads size; sha256=source_sha256;
  r2_key {level}/{source}/{id}-{sha8}.webp; uploaded_at NULL). On reload, derived columns
  (r2_key, sha256, content_type, width, height, bytes, uploaded_at) are kept unless source_sha256 changed.
  Slice 5 should overwrite them with the resized bytes' values.
- Admin-editable columns kept when edited_at set: topic_id, stem, options, key, explanation.
  --force-edited overwrites them and clears edited_at.
- Statuses removed/flagged are never overridden by the loader.
Tests: tests/bank_factory.py (made-up bank on disk + bank.toml), tests/test_loader_*.py.
Real load into local dev DB (oplan on 127.0.0.1:5434): 2,498 questions (575 college, 1,923 HS),
1 inactive (mbb-ar-post-030), 41 topics, 6 sources, 46 sections, 61 passages, 521 figures.
api/.env (gitignored) holds local DATABASE_URL + BANK_DIR.
