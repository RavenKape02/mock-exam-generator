# Bank loader (slice 4), written 2026-12-05, updated 2026-12-15

Console script `oplan-load` = `oplan_api.loader.__main__:main` (also `python -m oplan_api.loader`).
Flags: --bank DIR (else BANK_DIR), --dry-run, --force-edited, --only college|high_school.
(--upload-figures is slice 5.) Exit 0 ok, 1 validation/db failure, 2 usage (no bank dir / no DATABASE_URL).
`loader_database_url` adds sslmode=require for any non-local host.

Pipeline (loader/pipeline.py): prepare_bank(bank_dir, manifest) = read_bank -> normalize_files ->
assign_languages -> check_bank (raises BankValidationError(problems)) -> mark_inactive -> plan_figures. No DB until
write_bank(conn, bank, force_edited) which never commits (CLI owns one transaction; dry-run rolls back).
write_bank order: upsert_catalog (reads seeded levels/subjects; topics, sources, sections, passages;
deactivates topics no file lists) -> upsert_figures -> upsert_questions (parents_first order) ->
retire_missing (only loaded subjects; skips removed/flagged) -> report.bank_counts.

Modules: manifest.py (default manifest + bank.toml override, Manifest.only), shapes.py (BankFile,
BankQuestion, FigureUse, APP_SUBJECT_SLUGS), jsonfields.py (typed getters; read_figure, opt_str_list
shared by both readers), read_college.py, read_hs.py, reading.py, normalize.py (blank_to_none on every
explanation; college stems saying "underlin" -> **x** to <u>x</u>), language.py, validate.py,
inactive.py, sqlupsert.py (generic upsert: ON CONFLICT DO UPDATE ... WHERE any column
IS DISTINCT FROM -> re-run is a no-op; counts via RETURNING xmax=0; chunked 500), upsert_catalog.py,
upsert_figures.py, upsert_questions.py, retire.py, report.py.

Gotchas:
- No expanding IN params inside the executemany upsert (use OR chains) — SQLAlchemy refuses.
- Figures before upload: row describes ORIGINAL file (Pillow reads size; sha256=source_sha256;
  r2_key {level}/{source}/{id}-{sha8}.webp; uploaded_at NULL). On reload, derived columns
  (r2_key, sha256, content_type, width, height, bytes, uploaded_at) are kept unless source_sha256 changed.
  Slice 5 should overwrite them with the resized bytes' values.
- Bank shapes: a figure is a path string (no alt) or {file, alt} (college); "" or null = no figure.
  `flags` is an optional list of strings at both levels (null = []). FigureUse.alt is the question's
  own alt; upsert_figures keeps it as a per-question override only when it differs from the shared alt.
- Admin-editable columns (upsert_questions.EDITABLE) kept when edited_at set: topic_id, stem, options,
  key, key_source, explanation. --force-edited overwrites them and clears edited_at.
- Explanation merge: blank explanations become NULL (normalize.blank_to_none; migration 0020 did the
  same to old rows), so "has one" = IS NOT NULL. An edited question whose explanation is NULL still
  takes the bank's; one an admin wrote is never overwritten. It still counts in kept_edited, and is also listed in explanation_filled (QuestionResult/LoadResult), which the report prints as "Edited questions given the bank's explanation".
- Language (migration 0021, questions.language 'en'|'fil', check constraint): BankQuestion.language is
  None unless the bank says it. language.assign_languages sets the final value: the question's own key,
  else its passage's language, else 'fil' for a filipino-* topic, else 'en'. validate.py refuses any
  other value. language is NOT editable: the bank owns it, a reload overwrites it even on edited rows.
- Inactive reasons (inactive.py): mark_inactive returns {reason: [ids]}. "letter-only options with no
  figure" (wins when both apply) and "judged unusable as printed" (any flag starting "judge: unusable",
  case-insensitive). The flag is re-read on every load, so an admin restore is undone; to serve the
  question again, delete the flag in the bank. Report prints one "Inactive (<reason>)" block per reason,
  plus "Figures without alt text: N" and "Alt text with markup ($, \, **, <u>): N" (lines, not failures).
- Statuses removed/flagged are never overridden by the loader.
- Re-grade on a key change (2026-12-15): upsert_questions reads {id: key, edited, explanation empty}
  for stored rows before the upsert (_stored, batches of 1000), then for every row whose bank key
  differs from the stored one (edited rows only with --force-edited) calls
  services.regrade.regrade_question(conn, id, new_key, utc_now()) in the same transaction (the upsert
  has already locked the row). QuestionResult/LoadResult.regraded = {question id: RegradeResult}, only
  questions with answers > 0. Report: "Keys changed, past answers re-graded: N" + ids + answer totals.
  A --dry-run re-grades then rolls back, so it previews the change. Tests: tests/test_loader_regrade.py.
Tests: tests/bank_factory.py (made-up bank on disk + bank.toml), tests/test_loader_*.py.
Real load into local dev DB (oplan on 127.0.0.1:5434), 2026-12-05, before the judged-unusable flags: 2,498 questions (575 college, 1,923 HS),
1 inactive (mbb-ar-post-030), 41 topics, 6 sources, 46 sections, 61 passages, 521 figures.
api/.env (gitignored) holds local DATABASE_URL + BANK_DIR.
