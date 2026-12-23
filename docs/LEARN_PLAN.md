# Learn page: plan

Status: **approved by Raven, 2026-12-23. All phases.** Speed: "Planned" (the times in section 2).

**Goal:** students learn a weak topic, not just test it. It should feel as quick and hands-on as Duolingo, but still look like Oplan Aral.

**Picked:** Learn tab, Daily review, Topic levels, Quick 5, Study plan, Short lessons, Step-by-step solving, Hints, Find the mistake, Flashcards, Reading coach, Pattern trainer, Move and see, Sort and match, Streaks.

**Not picked:** How sure are you?, My notes, AI tutor, Leaderboard, Offline use.

---

## 1. The look: Duolingo feel, Oplan Aral style

Our design rules now say "don't make it look like a game". Your picks change that a little, so the Learn page gets its own rules. **Mock exams stay calm and do not change.**

| Take from Duolingo | Keep out |
| --- | --- |
| Buttons you can "press down" | Cartoon mascot |
| One small task per screen | Confetti |
| Answer panel that slides up | Points, hearts, losing lives |
| Progress bar on top | Guilt messages ("You lost your streak!") |
| Small reward at the end | Sound |

**Our own touch: chalk.** A right answer gets a chalk check mark. A finished day adds one chalk tally mark (like counting on a blackboard). That is the streak.

## 2. Animation rules (snappy)

**The main rule: the student never waits for an animation.** Taps work at once, even if something is still moving.

| Moment | What happens | Time |
| --- | --- | --- |
| Press a button | Goes down 3px | 40 ms |
| Let go | Springs back up | 140 ms |
| Pick an answer | Bubble fills | 100 ms |
| Right | Chalk check is drawn, row turns green | 160 ms |
| Wrong | Row turns red, one small shake (4px) | 160 ms |
| Answer panel | Slides up / goes away | 180 / 120 ms |
| Progress bar | Grows | 200 ms |
| Next step | Slides in from the right (Back: from the left) | 160 ms |
| Flip a flashcard | Turns over | 200 ms |
| Sort an item | Jumps to its group | 180 ms |
| Lesson finished | Ring fills, tally mark is drawn | 500 ms, tap to skip |

- Nothing takes more than **200 ms**, except the finish screen.
- No loops, no blur, no long one-by-one entrances. These feel slow on cheap phones.
- Going away is faster than coming in.
- Only move, scale, turn and fade things. The chalk marks are the one exception, and they are small.
- Tailwind and CSS only. No new packages.
- Android phones also give a tiny buzz (10 ms) on Check. Can be turned off in Settings. iPhones do not support it.
- If the phone is set to "reduce motion", things change at once with no movement. Color, icon and text still show right or wrong.
- Lesson steps do not use the page fade, because taps can be blocked while it runs.

**Fast also means no loading.** Practice mode now asks the server after every Check, which is slow on mobile data. In Learn, the answers load with the lesson, so feedback is instant. The result is saved in the background and sent again if the internet drops.

## 3. How we build it

| Way | Good | Bad |
| --- | --- | --- |
| A. Reuse practice mode | Least code | Only one exam can be open at a time, so a half-done review would block a mock exam. Slower Check. |
| **B. One new "lesson player" (my pick)** | All 9 activities share one screen, one set of animations and one save system | More work at the start |
| C. A separate page per feature | Easy to start | The same work 9 times |

With B, a lesson is a list of small steps. Each step has a type: card, solve step, question, find the mistake, flashcard, tap the sentence, pattern, slider, sort. The page only loads the types that lesson uses.

## 4. Features

**Learn tab** - Fifth tab: Home, Learn, New exam, History, Progress.
- Top: today's tasks and the streak.
- Below: pick a subject, then a topic. Weak topics first.
- Each topic shows its level, its lessons and a Quick 5 button.

**Daily review** - Questions the student got wrong come back.
- Right: 1 day, then 3, then 7, then done. Wrong: back to 1 day.
- At most 15 a day. The oldest come first. Late ones just wait, with no penalty.
- Questions left blank do not go in. They stay in "Retry mistakes". If not, one unfinished mock exam could add 100 or more.
- Does not use the daily question limit.
- When this goes live, each student starts with their 45 newest mistakes, not all of them.

**Topic levels** - From the last 10 answers in a topic.
- New: fewer than 5 answers.
- Learning: below 70% right.
- Good: 70% or more.
- Mastered: 90% or more, from at least 10 answers on 2 different days.
- Can go down again.

**Quick 5** - Five new questions on one topic. Uses 5 of the daily limit.

**Study plan** - The student enters an exam date, or skips it. Each day shows up to 3 tasks:
1. Daily review, if there is one.
2. A lesson or Quick 5 on the weakest topic.
3. A mock exam, once a week. Twice a week in the last month.

**Streaks** - One finished task or exam = one day. Missing 1 day a week does not break it. No red warnings.

**Short lessons** - 8 to 12 steps, about 5 minutes: idea, example, try it.

**Step-by-step solving** - The first example shows every step. The next one leaves out the last step for the student. Then two steps. Then they solve it alone.

**Hints** - A "Hint" button gives one small clue. It never gives the answer. First in lessons, later in bank questions.

**Find the mistake** - A solved problem with one wrong line. Tap the wrong line, then see the fix.

**Flashcards** - Tap to flip. Then tap "Got it" or "Again". "Again" cards come back in the same set.

**Reading coach** - Read a short text, answer, then tap the sentence that proves it.

**Pattern trainer** - Shows one change at a time (turn, flip, count, shade). Then the student picks the next figure.

**Move and see** - A slider changes a graph, shape or fraction. There is a small goal, like "Make the line steeper than 2".

**Sort and match** - Drag an item into its group, with a finger or a mouse. Tapping the item, then the group, also works, so keyboards and screen readers can do it too.

## 5. Build order

Each phase is finished, tested and usable by itself.

| Phase | What | New content? |
| --- | --- | --- |
| **0. Feel test** | One small clickable demo of the buttons, answer panel and finish screen. You try it on your phone and we fix the speed. Thrown away after. | No |
| **1. Core** | Learn tab, lesson player, animations, Daily review, Quick 5, Topic levels | No |
| **2. Lessons** | Short lessons, Step-by-step, Hints. College Algebra first (about 5 lessons) | Yes |
| **3. Habit** | Study plan, Streaks | No |
| **4. More activities** | Find the mistake, Flashcards, Sort and match | Yes |
| **5. Special ones** | Reading coach, Pattern trainer, Move and see | Yes |
| **6. More topics** | The other 40 topics, weakest topics of real students first | Yes |

Phase 1 comes first because it helps **all 41 topics** right away, using questions we already have.

**Content check:** every lesson is drafted, then solved again by a second check without seeing the answer, then you look at it. New lessons use our own examples, texts and drawings, not the reviewer books, because the GitHub repo is public.

## 6. Behind the scenes

**New data to save** (starts at migration 0031)
- Review list: student, question, which round, next date.
- Learn answers: student, topic, question or lesson step, right or wrong, time.
- Lessons finished: student, lesson, date.
- Student settings: exam date, buzz on or off.
- Topic levels and streaks are computed from these, not saved.

**Rules to keep**
- **The exam builder does not change.** Learn answers do not change the weak-topic formula or the score trend, so your study results stay clean.
- Questions inside an open exam never show up in Learn.
- Days follow Manila time.
- "Download my data" and "Delete account" include the new data.
- Lesson files live in the web app and load only when opened.

**Must change with it**
- `DESIGN.md`: add a Learn section, and limit "don't make it look like a game" to exams.
- The rule "never send the answer before grading": mock exams and practice keep it, Learn does not.
- Landing page FAQ: it says we do not teach lessons. Change this in Phase 2.
- Privacy policy: add exam date, reviews and lessons.

## 7. Done means

- Feedback shows within 100 ms of a tap, tested with the processor slowed down 4x and slow mobile data.
- 100 KB of JavaScript or less per page.
- Works at 320px wide, with 5 tabs and no cut-off text.
- Everything works with a keyboard and a screen reader. Nothing needs dragging.
- Lighthouse 90 or more, and 0 accessibility errors, in light and dark mode.
- All API and web app checks pass.

## 8. My choices (change any)

- [x] Style: game-like look for Learn only (Raven OK, 2026-12-23). No mascot, confetti or sound for now
- [x] Chalk check marks and tally marks
- [x] Small buzz on Android: on
- [x] Blank answers stay out of Daily review
- [x] Topic level cut-offs: 70% and 90%
- [x] Streak allows 1 missed day a week
- [x] Build order in section 5

## Sources

- [Nielsen Norman Group](https://nngroup.com/articles/animation-duration): simple feedback about 100 ms, big changes 200 to 300 ms, and 500 ms starts to feel slow.
- [Josh Comeau, 3D button](https://www.joshwcomeau.com/animation/3d-button/): press down very fast (34 ms), then a springy return. He uses 250 to 600 ms for the return. Ours is shorter.
- [Apple on Duolingo](https://developer.apple.com/news/?id=jhkvppla): lessons are short and quick, and right answers get a small reaction.
- [Rive on Brilliant](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations): the streak animation moves together with the number.
- [Decorative animation study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987435): moving decoration can hurt learning. That is why ours only reacts to what the student does. (From a search summary.)
- Chrome's web guides: press feedback, motion, springs, sliders.
- Duolingo does not publish its exact timings. The times in section 2 are our own, based on the sources above.
