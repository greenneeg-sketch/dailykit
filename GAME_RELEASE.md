# Daily Kit Challenge — Survival v2

## Detailed furnishing revision
The six flat furniture icons are replaced by individually generated textured pixel sprites: wood grain and brass drawer pulls, layered leaves, pleated lampshade, embroidered curtains, patterned woven rug and bevelled storage chest. Larger shop previews expose the added details. Transparency, asset references, offline cache and room layout regressions are checked. Existing prices, ownership and saved positions are preserved.

## Cozy toolbox redesign — 2026-10-16
Tool characters now live together in a softly colored toolbox. Original full pixel mascots replace humanoid overlays. Place multiple collected characters; drag every character and purchased furnishing independently with mouse or touch, or use arrow keys. Normalized layout coordinates save locally and can be reset. Six furnishings were redrawn on a 48×48 pixel grid; the new background uses muted sage, cream and light wood. Stars, XP and purchases migrate unchanged. Art provenance: game/COZY_TOOLBOX_ART.md. Core game, engagement, friend challenge and layout regression checks passed; real-device visual QA remains unperformed.

Public routes: /play/ and /en/play/. Build: python3 build.py, python3 build_en.py, python3 game/build_game.py.

Random server-issued seeds for online runs; independent local seeds offline. Five missions with progressive difficulty every five rounds. Starts at 30 seconds, caps at 60 seconds. Quality and mission type determine added time; scores below 500 gain none. Results advance automatically. A safety cap ends runs at 500 rounds.

Public name input (1–12 letters/numbers/spaces/_/-). One best survival score per browser device on the online board, top 10 plus own rank and nearby ranks. Legacy local scores are kept separately. Practice and offline runs do not submit to the global board.

Supabase project: ndyiuefcvhnqnfdziacv, organization selected by user. Edge function: dailykit-game. Schema source: game/leaderboard.sql. Function source: game/leaderboard-edge.ts. Custom device-secret + one-use session token authentication for submissions; only hashes stored. RLS enabled and anonymous table/RPC access revoked; service role is only inside Edge runtime. Public API returns aliases/scores, not player hashes. Per-device session rate limit, expiry, one-use claims, mission order, time budgets, score consistency checks. This is basic validation; it does not make browser games tamper-proof or stop users resetting device identity.

Stars buy eight mascot friends. Four one-time achievement missions grant extra stars. Owned friends open corresponding tools. Stars and collection are local, no money or chance rewards. Public name/score disclosure is shown before online play.

Tests: core mission/gain progression, prior home/PWA/drag regressions; live API create session, register valid score, own rank, invalid token and replay rejection. QA scores were removed after tests. No browser-control skill is available; real phone layout/gameplay QA remains necessary. Native app source unchanged; site and installed PWA updated.

## Season 2 balance correction
Coin targets are generated from a subset of displayed one-use coins; selection is reversible and wrong answers reveal one valid combination. Tested 9,000 generated puzzles across all levels. Time gains require 750+ points; <500 loses 1.5s, 500–749 loses 0.7s. Perfect gains: time 2.4s, cut 0.9s, color 0.8s, coins/memory 1.8s, decreasing with level. New online rules=3 season preserves prior rules=2 records separately. Collection and already-earned stars are preserved. Six new achievements require cumulative runs/points/high-scoring missions, a 30-round run and three distinct days.

## Engagement update
Three deterministic daily quests rotate at Korea midnight. Per-day progress counts survival v3 runs only; practice is excluded. Each quest grants two stars and 20 XP once. Separate lifetime achievement missions remain. No missed-day penalty.
Clock is a free starter companion; coin/pencil companions become selectable when collected. Three growth stages at 0/120/360 XP, with star/crown overlays. Play XP is bounded 5–70 per completed run. No score/time boosts. Existing stars/collection retained.
Sunny Study theme: six deterministic fixed-price decor purchases, with free placement/removal after buying. New state in haru-game-engagement-v1; local browser only, not cross-device synchronized.
Next rival is calculated from real server leaderboard entries, excluding self/lower scores; displays the points needed to exceed their best. New/first-place users get explicit alternate copy, no fabricated rival.
Tests: daily rotation/progression/duplicate claims, award idempotency, rollover, growth thresholds, nearest valid rival, persisted decor filtering, bilingual load order and offline cache. Real phone visual QA remains unperformed.

## Friend challenge and milestones
Result sharing creates a versioned seed/target/name link. Recipient opts into the friend duel; normal online random play is still available. Identical seed reproduces all mission types, order, levels and coin puzzles across devices. Shared target is explicitly sender-provided, not a server-verified match. Friend runs have separate local histories and are never submitted to the global board. Practice-only results do not offer challenge sharing. No auth/session/device tokens enter the URL.
Milestone notifications announce personal best, shared target surpassed, 10/20/30/50 rounds and 5/10 combos once per run. Best-so-far baseline is restricted to the same mode/seed. Main personal best remains survival v3 only.

## Adjustable 2.5D toolbox — 2026-10-16
Normalized item state now includes scale (60–150%), horizontal flip, relative depth layer, lock and desk attachment. The front/back depth perspective changes sprite size with floor position and orders overlap by foot position; manual front/back controls override it. Tap selects an item and opens a compact sticky touch editor. Plant and lamp snap to the desktop on drop, with an explicit surface selector as an accessible alternative. Attached props follow the desk; if the desk is put away, they return to saved floor coordinates. Existing purchases, XP and XY positions migrate without reset. All settings save locally, not across devices. Reset layout clears transforms and locks. Mouse, native touch, arrow keys, bounds, migration, lock, save/reload and attachment geometry tests pass; game/engagement/friend tests pass. Browser and real-device visual QA unavailable in this environment.
