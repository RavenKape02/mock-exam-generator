# Question reports in the web app (2026-12-06)

- `lib/api/reports.ts`: types (ReportReason, ReportStatus, MyReport, AdminReport, AdminReportPage), NOTE_MAX
  500 / RESOLUTION_NOTE_MAX 1000, `reportItem(examId, index, {reason, note})`, `listReports(query)`,
  `getQuestionReports(id)`, `closeReport(id, 'resolve'|'dismiss', note?)`. `ReviewItem.report` (results.ts)
  and `Overview.openReports` (admin.ts). Labels: `lib/data/reports.ts` (REASON_SENTENCES for students,
  REASON_LABELS / STATUS_LABELS for admin).
- Review (S6): each card's footer has a ghost "Report a problem" / "Reported" button (sr-only question
  number in its name, aria-haspopup=dialog). `ReportDialog.svelte` (next to ExamReview) is imported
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
- Admin: `routes/(admin)/admin/reports` (rows link to `admin/questions/{id}?from=reports#reports`; the
  detail page's back link then says Reports, and Edit/save/cancel keep `?from=reports#reports`; the panel
  scrolls itself to #reports on mount since it loads after the page) (QuestionList-style card: Segmented status, NativeSelect level and
  reason, table >= md, stacked rows on phones, Show more). `lib/state/reports.svelte.ts` holds the nav
  badge count (`loadOpenReports` once from AppShell when me.role is admin; the overview and the unfiltered
  open queue call `setOpenReports`; closing a report calls `refreshOpenReports`). nav.ts items may carry
  `badge()` / `badgeLabel()`; AppShell draws a bg-danger text-background count on the rail and tab bar
  (tab bar columns follow the item count). Overview has a full-width Reports link card (i=5).
- Question detail: `QuestionReports.svelte` (aside, id="reports", in `{#key q.id}`) lists open reports
  with Resolve/Dismiss (Modal with optional note), closed ones in a <details> (the API clears the student's
  note on close); after closing, focus goes to the next `[data-resolve]` button or the tabindex=-1 heading,
  then the status message is written; it calls the page's
  `detail.retry` so History shows "Report resolved/dismissed" (ACTIONS map).
