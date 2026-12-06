# Exam screens (S2 New exam -> S3 Take exam, S6 Review)

- New exam posts `POST /api/exams` (with the Turnstile token) and goes to `app/exams/{id}`. Take exam's `+page.svelte` loads the paper (`lib/api/taking.ts`) and renders `TakeExam.svelte` in `{#key}`; `toSections(level, sections, passages)` in `exam/exam.ts` adds passages and the catalog's subject names.
- Clock: deadline-based (`Date.now()`), `msLeft`/`deadline` plain vars, `$effect` runs only while `timerOn && !onIntro && !timeUp`; teardown saves the remaining ms. `timeUp` is a latched `$state` (set when the running clock hits 0), and it auto-submits. The timer menu (`ExamTimer.svelte`, native popover) only has the Show timer switch. Untimed resume (no timeLeftMin) gets the time for the remaining questions.
- After time up: `choose()` ignores input and `OptionBubble` gets `disabled`.
- Short landscape (max-height 30rem, below lg): intro goes two columns via the page `<style>` (`.intro`, `.intro-facts`, `.intro-notes`, `.intro-start` hidden). Phone footer is opaque `bg-card` (the blur used to smear the intro's Start button through).
- `passageParts`: title only when the first paragraph is one short line wrapped in straight or curly quotes.
- Review dates use `longDate` from `student/format.ts` (UTC).
