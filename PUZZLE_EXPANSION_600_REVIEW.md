# Puzzle expansion: 120 → 600

- Adds 480 stages, retaining the exact seeded rules, boards and replay behavior of stages 1–120. Frozen v2 core retained for compatibility checks.
- 100 chapters of six stages. New chapters use 12 mission patterns, with alternating easier collection stages and mixed-objective finales. Difficulty grows in 48-stage bands and remains bounded: 26–28 moves (27 on finales), at most 49 dust cells / 33 locks, and at most three simultaneous goals.
- Existing browser progress, active boards, sound settings, earned stars and shared toolbox wallet retain their v1 formats. Completing 120 now unlocks 121. Last completion returns to the map at 600.
- Stage map renders 60 stages at a time with previous/next, range selector, current-stage shortcut, disabled locked stages and bilingual accessible names. No rendering of 600 buttons at once.
- Korean and English descriptions/home game banner updated; service-worker cache v75 refreshes offline assets.
- Supabase private session/score table range constraints widened to 600. The existing replay verifier deployed as version 3 with the identical new core. No changes to authentication, RLS, ranking RPCs or existing player records.

## Validation (2026-10-23)

- Exact 1–120 legacy stage/board/replay comparison over eight seeds and up to four turns per seed.
- 480 new stage configurations checked across three seeds: stable boards, legal swaps, valid state and correct obstacle counts. Save/resume and final-stage reward dedup checked.
- Full randomized simulation: 7,200 runs, 189,414 resolved moves, 1,255 random-play wins. Gravity, stable/playable boards, invalid moves, specials, item activation, effects and reward dedup passed. Random-play wins are not a human win-rate estimate.
- Objective-aware solver: 1,350 wins in 1,440 attempts; all 480 added stages have a verified winning replay. Detailed results in `game/puzzle-expansion-600-balance.json`; run `node verify-puzzle-balance.cjs` to reproduce. A solved seed per stage demonstrates that configuration can be completed, not that every random board is guaranteed solvable.
- UI VM checks: previous 30-stage save, pagination boundaries/current-stage navigation, 600 completion, animation node retention, stars and save/resume. Audio and ranking tests passed.
- Live API: stages 1, 121 and 600 start → genuine server-seeded replay → finish accepted; score calculated server-side despite a forged client score; repeat finish does not duplicate score. Stage 601 rejected. Removed only the generated QA device's three score/session rows after testing.
- Browser QA: Korean/English range selection; 375px mobile map and three-goal stage 600 have no horizontal overflow. Screenshot in `docs/puzzle-600-mobile.jpg` shows seeded QA progress, not a real player's record. All temporary seed fixtures removed before packaging.
