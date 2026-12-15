# Student screens (S1, S2, S4, S5, S7, S8 + D4)

Routes under `src/routes/(student)/app/`: `+page.svelte` (S1), `exams/new` (S2), `exams/+page.svelte` (S4), `exams/[id]/results` (S5: loader page + `ExamResults.svelte`, with a not-found state), `progress` (S7), `settings` (S8 with the D4 AlertDialog).

Shared parts in `src/lib/components/student/`:

- `Panel.svelte`: a white `.card-surface` card with an `@container`, a heading row plus an `action` snippet, and `i` for the reveal stagger.
- `ExamListItem.svelte`: a link row with score tile, title, meta and chevron (S1 recent exams; S4 on phones).
- `DailyMeter.svelte`: the daily question-limit bar. `using` shows what the exam would take, in red when it is over.
- `format.ts`: `shortDate`/`longDate` (UTC), `num`, `percent`, `SHORT_SUBJECT`, `examQuestionCount`, `examTypeLabel`, `examMeta`. The topic split preview comes from `/api/exams/plan` (the server owns the formula). `lib/data/exams.ts` has `examScore`, `examTitle`, `weakTopics`; `lib/data/subjects.ts` has `SUBJECTS`, `LEVEL_SUBJECTS`, `QUESTION_COUNTS`.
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
