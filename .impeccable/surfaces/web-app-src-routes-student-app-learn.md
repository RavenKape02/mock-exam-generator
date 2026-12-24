---
version: 1
slug: "web-app-src-routes-student-app-learn"
primary_target: "web-app/src/routes/(student)/app/learn/+page.svelte"
related_targets: ["web-app/src/routes/(focus)/app/learn/play"]
---

## Scope

The Learn tab (`/app/learn`) and the lesson player (`/app/learn/play`), which runs lessons, Quick 5 and Daily review. Mode: Operate. Audience: Grade 12 and Grade 6 students on cheap phones with slow data. Action: finish one short task today. Spec: docs/LEARN_PLAN.md. Rules: the Learn section of DESIGN.md. Mock exams, practice papers and results are out of scope and stay calm.

## Direction contract

THESIS: Learning by doing, one small task per screen, with an answer the moment you tap; it takes the speed and press-down feel of a learning game and refuses the mascot, confetti, points, hearts, sound and guilt messages.
OWN-WORLD: The app's Pisara world plus a chalkboard: `board` panels with chalk writing and drawings, press-down keys with a solid lower edge, chalk checks and crosses, and a chalk tally as the only streak sign. The Learn tab keeps the shell, the white 22px cards and the ink pills; the player has no shell.
STORY: The student opens Learn, sees at most three tasks for today, taps one, works through short steps with instant feedback, and ends with one more tally mark.
FIRST VIEWPORT: Learn tab: everything on one laptop screen. "Today" with one to three short rows and one small main button, a slim chalkboard strip with the tally and the exam date, and beside them the topics of one subject, weakest first, one line each. A topic opens in place to its lessons and its Quick 5. Player: leave link and progress on top, one step in the middle, one button at the bottom.
FORM: Pinned by the owner, no concept roll run. He picked a Duolingo-like feel for Learn only, tried a clickable demo and approved its "Planned" speed on 2026-12-23. Signature move: the chosen row is marked in chalk in place, then the answer panel slides up. Nothing takes over 200ms except the finish screen (500ms, tap to skip), and the student never waits for motion. seed: none (owner-pinned, roll not run)
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
