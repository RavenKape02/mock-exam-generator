# Public screens (landing, log in, sign up), link previews and error page (updated 2026-12-15, Track 6)

## Landing `src/routes/(marketing)/+page.svelte` ("Chalk Dust Settles")

- Order: ScrubHero (`#top`), TryQuestionSheet, HowItWorks, WhyDifferent, WhatsInside, Faq, ClosingCta, LandingFooter, plus EnvironmentLayer (background) and OvalStrip (desktop only: 1280px wide and 640px tall or more). All in `lib/components/marketing/landing/`. The hero and closing band are always dark; the sections between use the app's light/dark tokens (`DARK_GROUND` in the page remaps dark mode).
- ScrubHero has two layouts with different copy constants: scrub (`HERO_BANDS`, `HERO_SETTLE`) and a still for phones, portrait tablets, reduced motion and Save-Data (`STATIC_HERO`). Change a promise in both.
- **Copy:** `marketing/landing/content.ts` holds every visible line and is the source. `design/landing/design-package.md` is history (first wording). A copy change needs the owner's approval and must say what the app really does. Approved 2026-12-15: unseen questions come FIRST and repeats start with the ones seen longest ago (never "only new questions"); explanations "where we have one" (2,488 of 2,498 have one, so do not promise all); questions come from published reviewers.
- `EXAMS[level].open` in content.ts is the one switch for "coming soon" (hero label, tickets, FAQ, footer).
- Copy outside content.ts that makes the same claims, so check it too: the page's `DESCRIPTION`, the picture panel in `(auth)/+layout.svelte` (never "Each one is new to you": exams repeat once unseen questions run out), the Terms, PRODUCT.md.
- TryQuestionSheet: real bank question `upcat-math-0048`, copied into `try-question-data.ts` (no API call; sync by hand if the item is edited); the sr-only role=status announces the result.

- **First paint on phones (2026-12-24):** what counts is how many different effects the graphics chip must prepare. So in the first screen: gradients with literal `rgb()` stops, never `color-mix()`; no `backdrop-filter`, not even at opacity 0; no fixed full-screen layer behind the page (EnvironmentLayer is absolute up to 720px); a solid header on upright phones. This took first paint from 1.16 s to 0.88 s and removed Lighthouse's long "Unattributable" task (Chrome waiting for the chip as it drops the old page). Measure several runs: one Lighthouse score swings by 20 points.

## Link previews (Facebook, Messenger, X)

- `src/app.html` has the shared tags: site name, type, locale, `og:image` (full address) with size and alt, `twitter:card`.
- `lib/components/common/SocialMeta.svelte` (`title`, `description`, `path`) adds the page's own og/twitter title, description and og:url (`SITE_URL` from `lib/data/contact.ts`). Every new public page needs it. Used by /, /login, /signup, /privacy, /terms.
- `scripts/fix-head.mjs` gives pages without one (app, admin, 200.html) the og:title "Oplan Aral: free entrance mock exams"; `scripts/check-build.mjs` fails the build unless each page has exactly one `og:title`, so never add a second one.
- Picture: `static/og-image.png` (1200x630, at most 300 KB), drawn from `../design/assets/og-image.html` (not a route; its top comment has the commands to make the PNG again). `api/tests/test_link_preview.py` checks size, weight, address and that no real test is named. After a change goes live: Facebook's Sharing Debugger, "Scrape again" (docs/DEPLOY.md section 9).

## Log in and sign up

- Split layout `src/routes/(auth)/+layout.svelte`: phone = CSS-only gradient band + Bloom (no image download); md+ = sticky auth-panel.png (eager, high priority, sources only match from 768px) with a caption card; form column bg-card, max-w-sm.
- `src/lib/components/auth/`: AuthHeading, ClerkAuth (mounts Clerk's sign-in / sign-up UI and keeps `?redirect_url=` on the link to the other form, which Clerk drops; its error state has a Try again that remounts via `{#key attempt}` and waits on clerk.ts's shared script/load promises), AuthGate (guards per-user layouts).
- Pages: login and signup only. Clerk's own screens handle email codes and password resets. The third Clerk screen, Email and password, is behind log-in: see `mem:student-screens`.

## Other

- `src/routes/+error.svelte`: on-brand 404/error, links home and app.
- Pill buttons are shadcn Button + `h-11 rounded-full` (no pill size variant exists yet). Inputs get `h-11 rounded-xl md:text-base` to keep 16px text.
- Privacy and terms: `mem:screens/legal-pages`.
