# Public screens (landing, log in, sign up) and error page

- P1 landing `src/routes/(marketing)/+page.svelte`: header, gradient hero (promise + Sign up/Log in pills, hero.png art, live question card), How it works (ol in one card, answer-sheet bubble row per step), What's inside (one ticket per level, "College entrance" / "High school entrance"; `EXAMS[level].open` in `marketing/landing/content.ts` switches a level to a dashed "Coming soon" ticket), closing CTA with Bloom, footer.
- `src/lib/components/marketing/landing/TryQuestionSheet.svelte`: real bank question `upcat-math-0048`, copied into `try-question-data.ts` (no API call); buttons with aria-pressed, bubble fills with animate-fill, explanation reveals, sr-only role=status announces result.
- Auth split layout `src/routes/(auth)/+layout.svelte`: phone = CSS-only gradient band + Bloom (no image); md+ = sticky auth-panel.png (lazy, so phones never fetch) with caption card; form column bg-card, max-w-sm.
- `src/lib/components/auth/`: AuthHeading, ClerkAuth (mounts Clerk's sign-in / sign-up UI; its error state has a Try again that remounts via `{#key attempt}` and waits on clerk.ts's shared script/load promises), AuthGate (guards per-user layouts).
- Pages: login and signup only. Clerk's own screens handle email codes and password resets (the old verify-email and forgot-password pages are gone).
- `src/routes/+error.svelte`: on-brand 404/error, links home and app.
- Pill buttons are shadcn Button + `h-11 rounded-full` (no pill size variant exists yet). Inputs get `h-11 rounded-xl md:text-base` to keep 16px text.
