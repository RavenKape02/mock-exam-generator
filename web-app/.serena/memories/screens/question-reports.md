# Question reports in the web app (2026-12-06)

- `lib/api/reports.ts`: types (ReportReason, ReportStatus, MyReport, AdminReport, AdminReportPage), NOTE_MAX
  500 / RESOLUTION_NOTE_MAX 1000, `reportItem(examId, index, {reason, note})`, `listReports(query)`,
  `getQuestionReports(id)`, `closeReport(id, 'resolve'|'dismiss', note?)`. `ReviewItem.report` (results.ts)
  and `Overview.openReports` (admin.ts). Labels: `lib/data/reports.ts` (REASON_SENTENCES for students,
  REASON_LABELS / STATUS_LABELS for admin).
- Review (S6): each card's footer has a ghost "Report a problem" / "Reported" button (sr-only question
  number in its name, aria-haspopup=dialog). `ReportDialog.svelte` (now `lib/components/exam/`, shared with
  TakeExam since 3.19: props keyReason, note, onsignedout; see `mem:exam-screens`) is imported
  dynamically on the first click and mounted in `{#key session}` so each open starts from the current
  report; the open binding is a function binding (`bind:open={() => reportOpen, setReportOpen}`) whose
  setter refocuses the card button in a rAF (Safari does not focus buttons on click) and only then writes
  the thanks into the page's status region (150 ms later): text written while the modal is open is inert
  and never read. Native radios
  (appearance:none `.radio`, transparent focus outline for forced colors) in Field.Set/Field.Legend, note in
  Field.Field, missing reason in Field.Error. Send uses aria-disabled (not disabled) while pending and gets
  focus back on failure; submit button outside the form
  via `form=` (Modal's actions snippet). Note count is read out politely only when <= 50 left, 700 ms after
  typing stops. Success: one sr-only role=status "Thanks. We'll check this question." plus an aria-hidden
  visible line on the card.
- Outcomes (2026-12-15, Track 2): `MyReport` carries `status`, `fixed`, `closedAt`, `resolutionNote` (the
  API sends a note only when the admin chose to show it and the exam is done). `ReviewItem.report` is the
  latest report, an open one first. Wording goes through `studentOutcome(report)` in lib/data/reports.ts:
  open / fixed (resolved + fixed) / checked (resolved before 0026, when "resolved" could mean nothing was
  wrong: never claim "fixed") / kept (dismissed). Review card footer (flex column): `OUTCOME_SENTENCES` "We
  fixed this question after your report." (circle-check, success) / "We checked this question after your
  report." / "We checked this question and kept it as it is." (lucide `search-check`; `info` broke the
  check-build script budget on app/exams/new), plus the note in quotes with sr-only "Our note: "; "Report a
  problem" shows again; "Reported" + thanks only while open. ReportDialog gets
  `report` only when open, so a new report after a closed one starts blank.
- Settings "Your reports": `routes/(student)/app/settings/MyReports.svelte`, full width (i=3), after Exam
  defaults + Appearance and BEFORE the Account / Delete account row, so Delete account stays last.
  `listMyReports(signal)` -> GET /api/me/reports `{items: MyReportRow[]}` (MyReportRow extends MyReport with
  id, examId, index, n, subject, stem; newest 50). Divided `<ul>` rows (no nested cards): "Question {n} ·
  {subject}" + status Badge (`STUDENT_STATUS[studentOutcome(r)]`: Waiting for a check / Fixed / Checked / No
  change, warning-soft / success-soft / muted / muted), one-line stem through `snippetText` (exam.ts: closes a
  `$` the API's cut left open, keeps the "…" outside, then `speechText`, so no LaTeX or tags show), reason sentence · Reported {longDate}, the student's
  note, "Our note". Link "See question {n}" -> `app/exams/{examId}/review#question-{n}` (ExamReview's onMount
  matches `#question-{n}` as well as `#q-{id}`, builds every card, sets `current` so the card gets the
  ring-brand mark, scrolls to it and focuses it: cards are `tabindex="-1"` + outline-none). Skeleton (aria-busy, inert) + sr-only status outside it,
  LoadError "We could not load your reports" with Try again, Empty with a Flag icon; "Showing your latest 50
  reports." at the limit.
- Admin close dialog (QuestionReports.svelte): note label "Note to the student (optional)", description "The
  student sees this on their review, under the question."; Resolve/Dismiss descriptions say what the student
  will read ("fixed" vs "checked and kept as it is").
- Admin: `routes/(admin)/admin/reports` (rows link to `admin/questions/{id}?from=reports#reports`; the
  detail page's back link then says Reports, and Edit/save/cancel keep `?from=reports#reports`; the panel
  scrolls itself to #reports on mount since it loads after the page) (QuestionList-style card: Segmented status, NativeSelect level and
  reason, table >= md, stacked rows on phones, Show more). `lib/state/reports.svelte.ts` holds the nav
  badge count (`loadOpenReports` once from AppShell when me.role is admin; the overview and the unfiltered
  open queue call `setOpenReports`; closing a report calls `refreshOpenReports`). nav.ts items may carry
  `badge()` / `badgeLabel()`; AppShell draws a bg-danger text-background count on the rail and tab bar
  (tab bar columns follow the item count). Overview has a full-width Reports link card (i=5).
- Question detail: `QuestionReports.svelte` (aside, id="reports", in `{#key q.id}`) lists open reports
  with Resolve/Dismiss (Modal with optional note), closed ones in a <details> (the student's note stays
  after close); after closing, focus goes to the next `[data-resolve]` button or the tabindex=-1 heading,
  then the status message is written; it calls the page's
  `detail.retry` so History shows "Report resolved/dismissed" (ACTIONS map).
- `MyReportRow.examStatus` (in-progress | done | abandoned): "Your reports" links done rows to the review, in-progress rows to the exam ("Back to the exam"), and shows "Exam discarded" with no link. ReportDialog takes `announcement` and forwards it to Modal; TakeExam passes it.
