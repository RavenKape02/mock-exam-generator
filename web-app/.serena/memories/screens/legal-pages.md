# Privacy policy and terms of use (updated 2026-12-15, Track 6)

- Route group `src/routes/(legal)/`: `+layout.svelte` (plain header: logo + Log in/Sign up, also for a signed-in student who comes from Settings; skip link; LandingFooter), `privacy/+page.svelte`, `terms/+page.svelte`. Prerendered via root +layout.ts; the API serves build/privacy.html and terms.html.
- Shared frame `src/lib/components/legal/LegalDocument.svelte`: props title, summary, effective (ISO), effectiveLabel, sections [{id,title}], children. Gradient masthead + Bloom (md+), contents card (sticky from lg), text on one card at 68ch. Each page `<section id tabindex="-1" aria-labelledby>` with an h2 must match the sections array. Prose styles are `:global` under `.prose`. An in-text link to a heading also moves focus by hand (onclick `focus({ preventScroll: true })`) and its target needs `tabindex="-1"`.
- Both pages are dated 2026-12-15 / "15 December 2026". The dates must match each other and be the deploy day: check them again before a deploy.
- Linked from LandingFooter, the (auth) layout's bottom line, /signup, and Settings "Help and legal" (which also links `terms#sources`).
- Each page has one `DESCRIPTION` constant for the meta description and the link preview (`common/SocialMeta.svelte`, see `mem:screens/public-landing-and-auth`). The address is `CONTACT_EMAIL` from `lib/data/contact.ts`.

## Privacy: copy tied to code facts

Read the code before you change or add a claim. `api/tests/test_legal_pages.py` fails when:
- a new table with a foreign key to `users` has no line in "What our server stores" (add it to `STUDENT_TABLES` there and to the deletion list on the page),
- a new localStorage key (`oplan-…` / `oplan:…`) is not on the page as `<code>key</code>`,
- the two pages' dates differ, or the 7-day (study account) or 14-day (rights owner) promise is gone.

What it cannot catch, so check by hand:
- Browser storage: `oplan-theme`, `oplan-level` (sent with requests, not stored by the server), `oplan:exam:<id>` (copy of an exam in progress; when it is removed), `oplan-admin` (admin hint). No cookies or analytics of our own.
- Server: users holds clerk_id, settings, timestamps and the study mark only; exams (mock and practice, retries, tab code), answers (flags, practice check time, old key after a re-mark), seen, saved, usage, reports.
- Export: "Your rights" lists what Download my data leaves out. Keep it in step with `api/src/oplan_api/services/my_data.py`; never write that the file holds everything.
- Deletion: DELETE /api/me cascades the user's rows, then deletes at Clerk. "What stays after you delete it": deleted_users tombstone (pruned after a day, on a later deletion), audit_log study-mark entries (with the Clerk id) and checked-report entries (question, report number, outcome, admin note; no account), emails, Heroku logs and backups, theme and level in the browser.
- `#study-accounts` (h3, linked from the short version): a study account is deleted by email within 7 days. This is a manual promise, nothing in the app does it: unmark the account on the admin Students page, then the participant deletes it in Settings.
- Emails to us: Send feedback puts the page path in the body, which can hold an exam id. No mail provider is named, because the repo does not record one.
- Admin pages section: what admins see per account and the totals. Turnstile sends token + IP to Cloudflare.

Owner decisions (2026-12-06): a "research" section (site-wide totals + invited participants' study accounts, reported only as totals), the researcher as personal information controller, legal basis = consent at sign-up + needed to run the service, inactive accounts are not deleted. NO study-end/90-day deletion promise; NO general under-18 parent-permission line anywhere (signup, terms, privacy): parent/guardian consent is stated only for under-18 study participants, in the research section. /signup shows "By signing up, you agree to the terms of use and the privacy policy" (signup/+page.svelte, not ClerkAuth).

## Terms: sources (#sources)

- The list comes from `lib/data/sources.ts` (`SOURCES`, `creditFor(slug, level)`), shared with the credit line in Answer review (`mem:exam-screens`). Owner-approved generic wording: no UPCAT, PSHS or Philippine Science, and no raw slug on screen.
- A new bank source (loader/manifest.py) needs a credit line. High school is matched by slug; college has one line for the whole level because the bank does not say which site a question came from. `api/tests/test_source_credits.py` checks this, including that there is still only one college source.
- Some explanations are the reviewers' own text (at least 408 matched), so never say that all explanations were written for Oplan Aral. No "AI-written" label on explanations either (owner).
- Rights owners: questions leave new exams while we check (the admin Remove action) and we reply within 14 days.
- Open with the owner: "hand-checked" in "Practice, not a promise" (and on the landing, log-in and admin pages) has no record behind it of a person checking each question.
