# Accessibility rules and the design check (2026-11-14)

Panel feedback: the study (Ch 3, Experiment 3) checks every screen with Google Lighthouse (mobile), axe-core
(WCAG 2.0/2.1/2.2 A+AA) and HTML_CodeSniffer via Pa11y (WCAG 2 AA), at 375px light, 1280px light, 1280px dark,
reduced motion on, after the page settles. Pass = Lighthouse a11y/perf/best-practices >= 90, 0 axe violations,
0 HTMLCS errors. SEO is not counted (the app is noindex on purpose: `<meta name="robots">` in app.html + the API's X-Robots-Tag header).
The 404 page gets axe/HTMLCS only (Lighthouse cannot score a 404 status).
Audit scripts live outside the repo (session scratchpad); serve with `bun run build` + `bun run preview --port 4173`.

Rules that came out of the fixes (keep them):
- Font sizes are rem, never px (`no-restricted-syntax` in eslint.config.js rejects `text-[13px]` and `font-size: 13px`).
- Large text: Segmented labels never wrap, so a switcher that is not `stretch` needs an `overflow-x-auto` row around it
  (History filter, admin overview). Test by setting `html { font-size: 130% }` at 360px.
- Type floor: `--text-xs` is 0.8125rem (13px at the default size) in app.css `@theme` (not Tailwind's 12px). Auth pages: labels, body and
  buttons 16px (`text-base`), small print 14px; the auth layout `<main>` bumps `[data-slot=field-label]` to text-base.
- Buttons whose visible text differs from their name: no aria-label; put `<span class="sr-only">` text around
  the visible text so the name contains it (AccountMenu avatar, Take-exam "23 / 28" pill, admin runs bars).
- shadcn RadioGroup.Item / Switch are buttons: a wrapping or `for=` label is not counted by axe/HTMLCS. Give
  them `aria-label` (radios) or `aria-labelledby` the Field.Label id (switches). Ids must not contain spaces.
- TrendChart: `role="group"` when points are links (an `img` cannot hold links), axis text aria-hidden.
  With 2+ series (a11y F6) each line gets a dash and a marker shape by index (`DASHES`, `SHAPES`, the
  `marker` snippet: circle/solid, square/dashed, diamond/dotted, triangle/dash-dot); the legend draws the
  same line + marker in a small aria-hidden svg. One series stays solid with circles.
- Shaded ovals (AnswerSheet, OptionBubble): the oval itself gets the fill colour with `delay-100` so the number
  sits on a real background after the 100ms fill animation (HTMLCS cannot see the absolutely positioned fill).
- AnswerSheet (a11y F6): any oval whose status is `wrong` (review, or a checked practice answer) gets the
  `wrongBadge` snippet, a red X badge in the cell's top-left (the flag owns top-right); the key's "Wrong" oval
  carries a smaller copy. aria-hidden: each oval's label already says "wrong".
- Verify email uses one native `<Input autocomplete="one-time-code" inputmode="numeric">`, not bits-ui InputOTP
  (Lighthouse flags its paste handling).
- A page's main content must not start invisible: an opacity-0 `reveal` on the panel holding the largest text
  makes Lighthouse count all JS before LCP (New exam was 85; without an entrance on its form Panel it scores 96).
  Keep `i=` (entrance) on secondary panels only.
- Sticky/fixed bars never cover focus: AppShell's root has `data-bars="shell"`, TakeExam's root
  `data-bars="exam"|"exam-multi"`; app.css (@layer base) sets html `scroll-padding` from the bars' heights
  (exam: `--bars-top` + `--bars-status` for ExamStatus's `.exam-status[data-kind]`). These bars are
  solid (no backdrop-blur; only the landing header has one). If a bar's height changes, change its numbers in app.css.
  The padding adds to an element's own `scroll-mt-*`/`scroll-mb-*`, so keep those small on phones (review cards and the
  admin Reports card: `scroll-mt-4 md:scroll-mt-24`). The shell's bar is as tall as its 2.75rem account button, not the logo. Short screens
  (max-height 30rem, below lg): the exam header sticks at a negative top, so only ExamStatus stays in view (never `static`:
  that hid the time warnings); it drops to top 0 while `.exam-bar` has :focus-visible. The phone subject strip hides.
- Skip links: AppShell (student + admin), the landing page and the legal layout each start with a
  "Skip to content" link to `main#main` (`tabindex="-1"`, `outline-none`); its onclick focuses main by hand
  with preventScroll (Lenis handles anchors). Put its padding on `focus:px-5`: Tailwind's `not-sr-only`
  resets padding to 0, so a plain `px-5` is lost.
- Answer review outline (a11y F7): h1 "Answer review", an h2 per question card ("Math · Question 37",
  id `qh-<question id>`, which also names the `<article>` via aria-labelledby) with an h3 Explanation
  (`Explanation level={3}`), then the h2 "Answer sheet" in the aside.
- Figure viewer (a11y F2): the question's `<img>` stays an image (its click is only a mouse/touch shortcut); the
  "Enlarge figure" button beside it is the keyboard and screen-reader way in. In "actual size" the scrolling box is a
  focusable, labelled region so the arrow keys scroll it. The switch changes its label, so it has no aria-pressed.
  Details: `mem:exam-screens`.
- While a Modal is open the page behind it is inert, live regions included: pass status text through Modal's `announcement`.
- Every page needs a meta description; (student) and (admin) layouts and the Take-exam page set one.

See also `mem:project-overview`, `mem:screens/public-landing-and-auth`.
