# Learn (tab `/app/learn`, player `/app/learn/play?lesson=|quick=|review=`)

Spec: `docs/LEARN_PLAN.md`. Decisions and contracts: `docs/superpowers/plans/2026-12-23-learn.md`. How to add a lesson: AGENTS.md.

- `lib/learn/`: pure code that bun can run. `types.ts` (step types), `play.ts` (queue, what is still to ask), `plan.ts`
  (today's tasks, `quickOf`), `lessons/index.ts` (list), `lessons/load.ts` (fetches one; `files.ts` maps ids to files and must not load with a page). Tested by `bun run check:learn`.
- `components/learn/Player.svelte` runs a `PlayRun`. `steps/load.ts` loads only the step types and scenes a run needs, and the
  finish screen with them. `kit/` = press buttons, options, answer panel, board, drawings.
- `routes/(focus)/app/learn/play/Run.svelte` turns the address into a run. A Quick 5 loads after mount, never in `load`:
  hover preloading would charge the student.
- Saving: `state/learn-queue.ts` (pure) + `learn-outbox.ts` (browser). Each page keeps what it added until the server confirms,
  because another tab can overwrite storage. `learn-session.ts` settles before log-out; `learn-sweep.ts` removes data over 7 days old.
- Size limits are tight: player 99.8 of 100 KB, `admin` and `admin/questions/[id]` at +1.0 of 1 KB. After any change to shared
  components run `bun run build`, then `node scripts/page-size.mjs`. A class string moved to `app.css` costs no JS.
- `vite.config.ts` decides the chunks (`LEARN` pattern, `learn`, `history`, shell). `scenes.` must stay out of the `learn` chunk.
