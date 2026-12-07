# Landing page design package: "Chalk Dust Settles"

Tier 1 package for the 10k-websites build, adapted to fal (Nano Banana Pro + MiniMax H3 Max) and the SvelteKit app. Every line of copy here ships verbatim. Band ranges and pixel numbers are starting points, checked later by the flick test.

## 1. Brand premise

**Pisara.** The chalkboard is where every Filipino student has watched a problem get solved. The whole page lives on one board: dust settles, one answer gets shaded, and the student is told plainly what to do next. Take a mock exam, check your mistakes, take another. Every section serves that loop.

## 2. Palette (hero and closing band; final values sampled from the approved footage)

```css
/* Landing-only tokens, scoped to the (marketing) page. Hero stays dark in both themes. */
--board:        #18382D; /* hero canvas, sampled from the shaded board; never near-black */
--board-scrim:  #0F241D; /* caption scrims; darker than the footage under it */
--board-panel:  #21473A; /* raised surfaces on the board (= rail-raised) */
--chalk:        #EDF2EF; /* text on the board */
--chalk-muted:  #A9BFB4; /* secondary text on the board */
--chalk-yellow: #F2D06B; /* the one oval; at most one yellow per screen */
--lit-green:    #4CC28A; /* empty rings in the oval strip, focus on the board */
```

Sections below the hero use the app's existing light and dark tokens (`bg-background`, `card-surface`, `text-muted-foreground` and the rest), so they follow the visitor's setting.

## 3. Type

- Display: Geist Variable 600, tracking -0.045em, line-height 1.02. Hero H1 and settle line at clamp(2.4rem, 5.6vw, 4.25rem). The character comes from the footage and the oval, not from a new font.
- Body and UI: Geist Variable 400/500 (brand rule).
- Labels: Geist 500, 13px, tabular figures, sentence case. No new font files.

## 4. Hero band map (about 400vh of scroll, desktop only)

| Band | Range | Footage moment | Copy (verbatim) | Entrance |
|---|---|---|---|---|
| 1 | 0.00 to 0.20 | Top of the board, light shaft upper right, dust hanging | Label: "UPCAT mock exams · PSHS NCE coming soon" / H1: "Free UPCAT mock exams." / Sub: "Nothing to buy. Nothing to ask your parents for." | Settled on load (one-time load ramp), then drift-down as dust falls |
| 2 | 0.22 to 0.38 | Descent begins, the lit band slides up and out | "No PDF to hunt for. No dead links. It runs right in your browser." | Blur-to-sharp, words coming out of the dust |
| lull | 0.40 to 0.50 | Dust veil passes the lens | (no text) | none |
| 3 | 0.52 to 0.68 | Board crisp again, warm patch rises on the right | "Every exam is new. Only questions you haven't seen yet." | Scatter: characters gather like settling chalk |
| 4 | 0.70 to 0.86 | Top of the yellow oval rises from the bottom edge | "See which topics you missed, subject by subject." | Word-by-word rise, matching the oval rising |
| settle | 0.88 to 1.00 | Camera at rest, oval in the warm light | Line: "Take a mock exam. Check your mistakes. Take another." / Sub: "Each new exam gives you more questions from your weak topics." / CTA: "Start a free mock exam" / Micro: "Free account. Just an email and a password." / Ghost: "Try one question first" | Word-by-word rise into a staged settle (line, then sub, then buttons) |

Caption lane: left 6% to 42% of the viewport. Action lane: right 55% (shaft, dust, the oval at about 66% across, 54% down). Top 16% is kept for the header.

## 5. Static hero copy (phones, tablets in portrait, reduced motion, and any failed video)

Image: a portrait crop of the final frame, centred on the yellow oval, fading down into `--board`.

- Label: "UPCAT mock exams · PSHS NCE coming soon"
- H1: "Free UPCAT mock exams."
- Sub: "Nothing to buy. Nothing to ask your parents for. Every exam uses questions you haven't seen yet."
- CTA: "Start a free mock exam"
- Micro: "Free account. Just an email and a password."
- Ghost: "Try one question first"

All of it is real HTML, painted at first load, never faded in from nothing.

## 6. Below the hero (in order; everything points to "Start a free mock exam")

### 6.1 Try one question (the one interactive moment)

The current TryQuestion box, redesigned as a sheet of answer paper. It uses the same real bank item (upcat-math-0048) and its worked explanation.

- Heading: "Try one question from our UPCAT bank"
- Meta label: "Item 07 · Math · {topic}"
- Under the options: one answer-sheet row of four ovals, A to D. Tap, click, or press A to D to shade one. A small "Check answer" pill confirms, so a mis-tap is never punished.
- Right: "Correct. This was a {topic} question."
- Wrong: "Not this one. The answer is {key}. Topic: {topic}."
- Then the worked explanation, then: "In a mock exam, your results show every topic like this. Your next exam gives you more of the ones you missed."
- Buttons: "Start a free mock exam" and ghost "Try another question" (only if a second safe item is added; otherwise left out).

### 6.2 How it works (the loop)

- Heading: "How it works"
- Intro: "The loop many UPCAT takers already use. We just set it up for you."
- 1. "Take a mock exam." / "Pick the full UPCAT or one subject, with 10 to 60 questions per subject. Shade your answers like on the real answer sheet. The timer is there if you want it."
- 2. "Check your mistakes." / "See your score for each subject and each topic. You know right away where you lost points."
- 3. "Take another." / "Your next exam gives you more questions from the topics you missed, and none you have seen before."

Layout: the existing answer-sheet strip idea (rows shading one more bubble each), rebuilt larger, on the left of a wide split.

### 6.3 Why it's different

- Heading: "Not another PDF"
- Intro: "Most free reviewers are files you finish once and then memorise. This works differently."
- "A new exam every time." / "Each mock is built from questions you haven't answered yet. You can't memorise your way through it."
- "It follows your weak topics." / "Miss a lot of Geometry, and your next exam gives you more Geometry."
- "Checked questions." / "Questions come from a hand-checked bank, plus new ones that a second check has to pass first."
- "Free, with no catch." / "No trial clock, no card, no ads. Your email and a password are all you need."

Layout: a different skeleton from 6.2: four short cards in a 2 by 2 grid with a small drawn chalk motif each.

### 6.4 What's inside

- Heading: "What's inside"
- Intro: "Two entrance exams, four subjects each. A full mock exam has 60 questions per subject. You can answer up to 1,200 questions a day."
- UPCAT card, badge "Open now": "For Grade 12 students." Subjects: Math, Science, Reading Comprehension, Language Proficiency.
- PSHS NCE card, badge "Coming soon": "For Grade 6 pupils. Its question bank is still being prepared." Subjects: Science, Math, English, Abstract Reasoning.

### 6.5 FAQ (the real worries, in their words)

- "Is it really free?" / "Yes. There is nothing to buy and no trial that runs out. You don't need to ask your parents for money."
- "Is this the real UPCAT?" / "No. We are not part of UP, PSHS or DOST. The mock exams follow the same four subjects and the same kind of answer sheet, so practice feels close to test day."
- "Will it teach me the lessons?" / "No. It is the practice-test half of your review. Use it beside your books and notebooks to find what to study next."
- "Do I need to download anything?" / "No. It runs in your browser, on a phone or a computer. There is no PDF or app to find."
- "Where do the questions come from?" / "From a question bank that people checked by hand, plus new questions that must pass a second check before you see them."
- "What do you need from me?" / "Only an email and a password. No name, school or phone number."
- "When is PSHS NCE coming?" / "Its question bank is still being prepared. We will open it when the questions are ready."

### 6.6 Closing call to action

Background: the settle frame (the board with its yellow oval). The docked oval from the side strip flies back onto the board's oval.

- Line: "Your first mock exam is free. So is every one after it."
- Sub: "Start now, and see your weak topics after one exam."
- CTA: "Start a free mock exam" / ghost "Log in"

### 6.7 Footer

"Free UPCAT and PSHS NCE mock exams for Filipino students. Not affiliated with UP, PSHS or DOST." Links: Log in, Sign up.

## 7. Signature element and vector layer

- **The chalk oval that leaves the board.** At the settle, a drawn chalk-grain oval (static SVG texture, no live filter) sits exactly over the footage's oval. As the page releases, it lifts off and docks into a slim answer-sheet strip on the right edge: one empty green ring per section, each a real labelled link. The yellow oval slides to the section in view. Only at 1280px wide and 640px tall or more. Reduced motion: already docked, no sliding.
- **Environment layer:** one fixed layer behind the page with a fine static chalk grain and one very soft warm glow drifting on a 90-second cycle. Static grain only on phones and reduced motion.
- **Whisper-level life per section:** a self-drawing chalk underline in 6.2, a slow dust drift in 6.3, the oval shading in 6.1.

## 8. Engineering list

From `scrub-pipeline.md`: Blob fetch with the loading ring and watchdog, dt-normalised lerp in a rAF loop that rests, gated seeks, delta-gated DOM writes, band pacing plus the flick test, the four-layer legibility system plus the worst-frame audit (3.5:1), the five static-hero gates kept live in CSS and JS, complete-without-video, and the quality floor.

Project rules on top: everything scoped to `(marketing)/+page.svelte` and `lib/components/marketing/landing/*`, no edits to shared components or global CSS, no new packages, coexist with the root Lenis (read `window.scrollY` in rAF, no wheel handlers), new JS within about 19 KB gz, video imported through Vite so it gets a hashed and cached URL, video never fetched on phones, reduced motion or Save-Data.

**Exam availability lives in one place.** No generated image or video carries any text or names an exam. Every "open now" / "coming soon" line (hero label, static hero, What's inside badges, FAQ) reads from one landing-only settings constant, so opening PSHS NCE later is a one-line change with no new assets.

## 9. Copy gate

Every line above ships verbatim. Before anyone sees the build: zero em dashes, zero stock words (leverage, seamless, empower, unlock, robust, actionable, data-driven, solutions), and a sweep for AI tells. No testimonials, counts, pass rates, or "official" claims.
