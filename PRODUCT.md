# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students reviewing for Philippine entrance exams**, at two levels:
  **College entrance** (Grade 12 students, about 17 years old) and **High
  school entrance** (Grade 6 pupils, about 11–12, aiming for science high
  schools). Design and copy are tuned for teens: calm and serious enough for
  a Grade 12 student, with words simple enough for a Grade 6 pupil. Nothing
  childish.
- They mostly use **low-end Android phones on slow mobile data**; some use
  iPhones, iPads, laptops and desktops.
- **The researcher (admin):** checks the question bank, the ready pool of
  generated questions, and the results of each generation run.

## Product Purpose

Oplan Aral gives students free college and high school entrance mock exams.
The app names the levels, never the real tests (UPCAT, PSHS NCE), and is not
affiliated with UP, PSHS or DOST. Questions come from a checked
question bank. After each exam the student sees their score per subject and
per topic and can retry the questions they got wrong, and the next exam gives
more questions on their weak topics. Between exams, the Learn tab teaches the
main ideas of each topic in short steps and brings back questions they got wrong.

Success: students take repeated mock exams, see where they are weak, and
practise and learn those topics more.

## Positioning

Other Philippine reviewers are fixed quiz pages and PDFs. Oplan Aral builds
a fresh mock exam each time, starting with questions the student has not seen,
and shifts questions toward each student's weak topics. When a subject runs
out of unseen questions, it repeats the ones seen longest ago.

## Operating Context

- College entrance: 4 subjects (Math, Science, Reading Comprehension,
  Language Proficiency). High school entrance: 4 subjects (Science, Math,
  English, Abstract Reasoning). The API's catalog is the source of the
  levels, subjects and topics.
- A full mock exam is 60 questions per subject. Students can also take one
  subject only, and set 10–60 questions per subject.
- Practice mode: 10, 20 or 30 questions with no timer. The student checks each
  answer and sees the right one at once. New questions come from one subject
  or one topic, or the student retries their mistakes. Practice shapes the
  weak topics but not the score trend.
- Learn, its own tab, is for one weak topic at a time:
  - **Lessons:** 8 to 12 small steps, about 5 minutes, for every topic at both
    levels. They use only our own examples, texts and drawings, never the bank.
  - **Daily review:** questions the student got wrong come back after 1, 3 and
    7 days, at most 15 a day at each level. Blank answers stay out.
  - **Quick 5:** five new bank questions on one topic.
  - **Topic levels** (New, Learning, Good, Mastered), from the last 10 answers
    to bank questions in the topic.
  - **Today's plan:** up to three tasks. A mock exam is one of them once a week,
    or twice a week in the last month before the exam date (if one is given).
  - **Streak:** one finished task or exam makes a study day, and one missed day
    a week does not break it.
- Learn does not change mock exams or scores: its answers never count in the
  weak-topic split or the score trend. Only the questions of a Quick 5 count as
  seen, so the next exams prefer others.
- Daily limit: 1,200 questions per student, charged when a mock exam, a
  practice with new questions or a Quick 5 starts (Manila day). Retrying
  mistakes, Daily review and lessons are free.
- One exam in progress at a time, practice included: resume it or abandon it.
  Learn can be used meanwhile, but never shows a question from that exam.
- Mock exam timer, if the student keeps it on: 1 minute per question; the exam
  submits itself when time is up. Options are never shuffled. A question
  without an explanation says "No explanation yet".
- Reading questions sit under their passage. Figure questions (all Abstract
  Reasoning, some Math and Science) show an image.
- Students know the paper exam and its shaded answer sheet.

## Capabilities and Constraints

- Current stage: **working app**. Real log-in (Clerk), exams built and
  graded by the API, results and progress stored in Postgres.
- Stack (from the study's Ch 3): SvelteKit + TypeScript + Tailwind CSS +
  shadcn-svelte (bun) for the web app; FastAPI + Postgres in `api/`, which
  also serves the built pages, on Heroku. Clerk log-in, Cloudflare Turnstile
  before an exam starts, figures on Cloudflare R2. Admins are the Clerk ids
  in `ADMIN_CLERK_IDS`.
- **When answers are sent:** a mock exam never carries the right answers until
  it is submitted, and a practice paper carries only those of questions already
  locked with Check. Learn is the exception (changed 2026-12-23): its questions arrive with
  their answers, so feedback is instant on slow data. Results are saved in the
  background, and the API grades every bank question itself.
- Kept out of search engines (robots noindex) while the study runs.
- Pages must be light: ≤ 100 KB JS (gzipped) per page, Tailwind-only
  animation, no extra libraries without approval.
- Lenis smooth scroll is approved by the owner (2026-10-31): the one extra
  library, wheel/trackpad only, off for reduced motion.
- Light and dark mode. English only.
- Plan: `docs/BACKEND_PLAN.md`; Learn: `docs/LEARN_PLAN.md`; deployment:
  `docs/DEPLOY.md`. The screen list started in `docs/PROTOTYPE_PLAN.md`.

## Brand Commitments

- Name: **Oplan Aral** ("operation study").
- Visual reference the owner made binding for layout, shapes and motion:
  `design/reference/PremiumDashboard.jsx` (dark rounded icon rail, soft rounded
  cards, the Bloom flower, Geist font, springy motion).
- **Palette (owner's choice, 2026-10-31): "Pisara"**, classroom chalkboard
  green (`#1F8A5B`, rail `#16352B`) with a chalk-yellow highlight (`#F2D06B`).
  It replaces the reference's lavender and violet. No purple anywhere. Chosen
  because green suits anxious test-takers and fits the classroom; it must not
  drift toward UP's maroon and green.
- No official UP, PSHS or DOST logos or seals.

## Evidence on Hand

- College entrance bank: `../Paper/Question Bank/UPCAT/bank/*.json` (575
  checked questions, topic-tagged, WebP figures).
- High school entrance bank: `../Paper/Question Bank/_staging/` (1,923
  checked questions from published reviewers, topic-tagged).
- Both are loaded into Postgres by the API's bank loader.
- Lessons: `web-app/src/lib/learn/lessons/`, one file each, written for the app
  and solved again by a second check without seeing the answers.
- No testimonials, user counts, pass rates or partner logos exist. Do not
  invent any.

## Product Principles

1. Exam-real: the exam screen should feel like the real test, so practice
   transfers.
2. Show the weak spot, then the next step: every result points to what to
   study next, and Learn is where they study it.
3. Light and fast on a cheap phone before anything else.
4. Honest: never claim results, affiliations or numbers we don't have.

## Accessibility & Inclusion

- Users include minors; ask only for email and password (Data Privacy Act
  of 2012).
- WCAG AA contrast, tap targets ≥ 44px, full keyboard use on the exam
  screen, reduced-motion support.
