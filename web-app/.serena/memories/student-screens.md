# Student screens (S1, S2, S4, S5, S7, S8 + D4)

Routes under `src/routes/(student)/app/`: `+page.svelte` (S1), `exams/new` (S2), `exams/+page.svelte` (S4), `exams/[id]/results` (S5: loader page + `ExamResults.svelte`, with a not-found state), `progress` (S7), `settings` (S8 with the D4 delete dialog, a `common/Modal.svelte`) and `settings/account` (Email and password); both are described at the end.

Shared parts in `src/lib/components/student/`:

- `Panel.svelte`: a white `.card-surface` card with an `@container`, a heading row plus an `action` snippet, and `i` for the reveal stagger.
- `ExamListItem.svelte`: a link row with score tile, title, meta and chevron (S1 recent exams; S4 on phones).
- `DailyMeter.svelte`: the daily question-limit bar. `using` shows what the exam would take, in red when it is over.
- `format.ts`: `shortDate`/`longDate` (Manila time), `isoDay` (the Manila day of an ISO timestamp, for file names), `num`, `percent`, `SHORT_SUBJECT`, `examQuestionCount`, `examTypeLabel`, `examMeta`. The topic split preview comes from `/api/exams/plan` (the server owns the formula). `lib/data/exams.ts` has `examScore`, `examTitle`, `weakTopics`; `lib/data/subjects.ts` has `SUBJECTS`, `LEVEL_SUBJECTS`, `QUESTION_COUNTS`.
- `styles.ts`: `pill` (ink pill Button classes, 44px tall) and `cardLink`.

S5 sequences its bars with CSS in the page `<style>` (`.seq` + nth-child overriding BarList's inline delay). It also holds print CSS that hides the shell.

Study modes (Track 3, 2026-12-15):

- New exam (`exams/new/+page.svelte`): Mode segmented (mock / practice), "Questions from" RadioGroup bound to `source` (New questions / My mistakes), Topic NativeSelect ("{name} · {n} new" / "· all seen" from plan `unseen`), count capped at 30 in practice (the mock count comes back on a switch). `readPrefill()` reads mode, level, subject, topic, source, fromExam once, checked against the catalog. Mistakes flow: `fromRecord` / `sourceExam` (getExam of fromExam; 404 or not done drops it, another level switches the form), `pickable` subjects, `offerAll` ("All subjects" only when more than one subject is in scope, sends type=full), `wholeScope`, `allSubjects`, and `retired` (note when some mistakes left the bank). Mistakes runs use "Retrying mistakes doesn't use your daily questions.", hide the repeats notice, New questions left row and weak-topic split. The "New questions left" row and repeats/short Alert (role null inside a polite aria-live wrapper) come from plan unseen/repeats/shortBy. Header says "New practice" in practice mode.
- `lib/data/exams.ts`: `examTitle` practice forms ("{Level} practice: {Topic}" / "{Subject}" / "{Subject} mistakes"), `weakTopics` drops all-right topics, `topicPracticeHref(level, subject, topic)`, `mistakesPracticeHref(level, fromExam?)`, `examMistakes(e)` (unused so far). `format.ts` examMeta/timeUsed handle practice (questionCount, untimed); examTypeLabel says "All subjects" for a full practice.
- `WeakTopicList.svelte` (student/): `<ol>` of `<a>` rows linking to a topic practice (sr-only "Practice " prefix, trailing word from @xs); used by Results and Progress. The Dashboard's weak topics link through BarList `Row.href` (linked rows; uses latestDone's level).
- History (`exams/+page.svelte`): filter All / Full / One subject / Practice through `filterQuery()` (mock filters send mode=mock); "Practice" Badge inside the row link; "Saved questions" ghost pill in the header, with no count on purpose (deviation from plan 3.17, which asked for "Saved questions ({n})" here too: History lists every level, saved counts are per level).
- Retry links: Results "Retry {n} mistakes" pill in the focus panel; Review header "Retry mistakes"; Progress bottom button "Retry my mistakes ({n})" (ProgressReport.mistakes) else "Start a new exam". Progress header "Saved questions ({n})".
- Saved page `app/saved` (preloaded in preload.ts): studied level (LevelSwitch) + subject Segmented, one Panel per subject, rows with snippetText stem (2-line clamp), figure icon, "Open" (name adds topic and saved date, aria-describedby the stem) -> review#question-{n}, Remove (same name pattern; optimistic; focus moves to the next/previous Remove or the empty h2; removing the last row on screen with more pages reloads the first page after the delete, skeleton meanwhile, then focuses the first Remove; restored on failure). Paged with `listSaved`.
- Practice wording elsewhere: Dashboard hero "Continue your {level} practice", pending cards and History banner "Continue practice"; Results "Practice doesn't change your score trend."
- Dashboard empty state ("No exams yet") only when `recent` is empty and there is no `latestDone`: practice-only students keep Recent exams, with "No mock exam yet" notes in Last score and Topics. Progress `fresh` needs no trend AND no topic results AND no mistakes (trends are mock-only).

Settings (Track 6, 2026-12-15), `settings/+page.svelte`:

- Panel order: Exam defaults, Appearance, Your reports (`MyReports.svelte`), Help and legal, Account, Delete account. **Delete account stays last**; a new panel goes before Account.
- Help and legal: "Send feedback or ask for help" (`feedbackHref('Settings')`, with the address written out for phones with no mail app), Privacy policy, Terms of use, Where the questions come from (`terms#sources`). Phones: rows with lines between; from 640px the three page links share a row.
- Account: the email (read-only, from `account.email`), "Email and password" and "Download my data". The download calls `exportMyData()` and saves the JSON from a Blob as `oplan-aral-my-data-{isoDay(exportedAt)}.json`. The button uses `aria-disabled`, not `disabled`, while it prepares, so it keeps keyboard focus.
- Delete account: a skeleton until /me loads (it may be a study account); a study account (`me.isTestAccount`) gets text with CONTACT_EMAIL and no button; if /me fails the button shows and the API decides. A 403 `study_account` (marked after the page loaded) shows the API's message, leaves only Close in the dialog and switches the panel to the study text. After a delete: `forgetAdmin`, `clearAllBackups`, Clerk signOut, landing page.

Email and password (`settings/account/`: `+page.svelte`, `+page.ts` head, `ClerkProfile.svelte` next to the route; in preload.ts):

- ClerkProfile mounts Clerk's own account screen (`mountUserProfile`, routing 'hash') through `getClerkUI()`. The Settings link has `data-sveltekit-reload`, because Clerk takes its screens only when it first loads (see `mem:api-plumbing`).
- "Drawn" is detected by `.cl-cardBox` (MutationObserver). `.cl-userProfile-root` is on the mount element itself, so it is no sign. Not drawn after 20 s = LoadError whose Try again reloads the page; a late screen still replaces the error.
- Colours are `LIVE_COLORS` from clerk.ts: the app's CSS variables (`var(--card)`…), not values read at load, because the theme can be switched on this page. Clerk's photo and name section and its own Delete account section are hidden with CSS only: "Allow users to delete their accounts" must also be off in Clerk's dashboard (owner), or a student could delete at Clerk and leave the exams behind.
- A `clerk.addListener` puts a new main email into `account.email` at once.
- Clerk's "verify it's you" dialog (asked when the log-in is not recent) is drawn outside the mounted screen, so it ignores `appearance` here: its card is styled under `userVerification` in clerk.ts `appearance()`. To see it at once, in the console: `Clerk.__internal_openReverification({ level: 'first_factor' })`.
- Clerk changes tab with `location.hash = …`, a history entry without SvelteKit's state, and Back to it from another page left that page on screen. `claimHistoryEntry` (on hashchange) marks it with `replaceState(location.href, …)`; `''` would drop the hash. The log-in and sign-up forms (ClerkAuth) use the hash too and do not do this yet.
- Clerk keeps its open tab in the address hash. Nothing in the shell may change the hash here: AppShell's skip link prevents the default and moves focus and scroll by hand. The Settings rail button stays lit on sub-pages.

Account menu (`shell/AccountMenu.svelte`): "Send feedback" = `feedbackHref(page.url.pathname)`. The menu has a max height and scrolls inside, so it fits short screens and large text: keep that when a row is added.
