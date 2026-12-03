# Puzzle expansion: 30 → 120 — 2026-10-21

The puzzle now has 20 chapters of 6 stages (120 stages, maximum 360 map stars). Stages 1–30 retain exactly the previous level definitions, random seeds and replay outcomes; existing local stage scores, stars, active boards, wallet and verified server records are retained. A player who has completed 30 can continue at 31. The final completion button returns to the map at 120.

Stages 31–120 add 15 themed chapters and six rotating objective combinations: two colours; colour plus locks; dust plus colour; locks plus dust; two colours plus dust; and a score/dust/lock finale. Across five 18-stage bands, targets rise and move budgets ease from 28 to 26. Obstacles remain within the 64-cell board (at most 44 dust / 30 locks). All generated initial boards have legal moves. This is not a promise that every random board or every move sequence can be won.

The 3-goal HUD uses two columns within the goal area so it stays within narrow screens. KO/EN page metadata, arcade captions, maps, result text, cache and future builders reflect 120. Browser inspection verified 375px Korean and English stage-120 layouts with body width == scroll width (375), three visible goals and the retained coloured sprites/dust. Direct browser inspection of a synthetic 30-stage-complete save verified 31 enabled and 32 locked, with 120 map buttons. Browser proof: docs/puzzle-120-mobile.jpg. This was responsive browser QA, not a physical-device run. Temporary browser fixtures were removed before packaging.

## Backend

Migration `expand_puzzle_to_120_stages` widens the existing session/score CHECK constraints to 1–120 without deleting records or changing RLS/privileges. Source SQL: game/puzzle-expand-120.sql; initial schema range also updated. The existing `dailykit-puzzle` Edge Function is version 2 with the matching exact puzzle-core.js and C.LEVEL_COUNT input bound. Auth, score recalculation, deduplication, rate limits and old-session compatibility are unchanged. New move budgets remain at or below the existing 28-move replay limit.

## Validation

- verify-puzzle-expansion.cjs: 240 legacy seeded boards and up to four moves each exactly match the frozen v1 core in game/legacy-puzzle-core-v1.cjs; new stages, bounded obstacles, save/resume, 31 unlock, full 120-stage progress and rewards.
- verify-puzzle.cjs: 1,440 random runs across 120 stages; 36,367 valid resolved turns, no invalid board/gravity/obstacle invariants. Existing item and combo assertions pass.
- Objective-aware solver: 270 new-stage runs, 258 wins; at least one full winning replay for each of all 90 added stages. Fixtures: game/puzzle-expansion-balance.json. Solver success is not a human difficulty estimate.
- verify-puzzle-ui.cjs / verify-puzzle-ranking.cjs: retained animation/sprite nodes, map, taps/swipes, save/resume, wallet dedup, nickname/ranking flows; added 31 transition and 120 final completion.
- Live server-issued random seeds: stage 1 cleared in 3 moves (2,640 / 3 stars), 31 in 9 (8,520 / 3), 120 in 23 (18,880 / 1). Server recalculated scores, ignored a forged client score, accepted replays and kept repeat submissions idempotent. Stage 121 rejected with 400. Three QA scores and four QA sessions belonging only to the two generated QA device hashes were removed afterward.
- Transactional SQL test accepted 31 and 120 and rejected 121; rolled back.
- Security advisor: unchanged INFO-only no-policy RLS notices for private service-only tables, with no new exposed permissions (https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy).

Native app binary was not built/released; this updates the hosted web/PWA game.
