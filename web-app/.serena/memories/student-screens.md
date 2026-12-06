# Student screens (S1, S2, S4, S5, S7, S8 + D4)

Routes under `src/routes/(student)/app/`: `+page.svelte` (S1), `exams/new` (S2), `exams/+page.svelte` (S4), `exams/[id]/results` (S5: loader page + `ExamResults.svelte`, with a not-found state), `progress` (S7), `settings` (S8 with the D4 AlertDialog).

Shared parts in `src/lib/components/student/`:

- `Panel.svelte`: a white `.card-surface` card with an `@container`, a heading row plus an `action` snippet, and `i` for the reveal stagger.
- `ExamListItem.svelte`: a link row with score tile, title, meta and chevron (S1 recent exams; S4 on phones).
- `DailyMeter.svelte`: the daily question-limit bar. `using` shows what the exam would take, in red when it is over.
- `format.ts`: `shortDate`/`longDate` (UTC), `num`, `percent`, `SHORT_SUBJECT`, `examQuestionCount`, `examTypeLabel`, `examMeta`. The topic split preview comes from `/api/exams/plan` (the server owns the formula). `lib/data/exams.ts` has `examScore`, `examTitle`, `weakTopics`; `lib/data/subjects.ts` has `SUBJECTS`, `LEVEL_SUBJECTS`, `QUESTION_COUNTS`.
- `styles.ts`: `pill` (ink pill Button classes, 44px tall) and `cardLink`.

S5 sequences its bars with CSS in the page `<style>` (`.seq` + nth-child overriding BarList's inline delay). It also holds print CSS that hides the shell.
