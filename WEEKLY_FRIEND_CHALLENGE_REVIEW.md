# Weekly rewards and friend puzzles — 2026-10-29

## Weekly league

- Private weekly snapshots; existing member leaderboard scoring and opt-in unchanged. First rewarded week starts 2026-10-26; first close is 2026-11-02 00:00 Asia/Seoul.
- Per game 1st/2nd/3rd/4–10th/other qualified ranks earn 100/60/40/20/10 GP. Ties share rank/reward. Three eligible signed-in verified completions required; puzzle/Sudoku require distinct levels. Assisted, free practice, imported saves and friend puzzles do not qualify. A receipt must belong to the mapped member's heart participation.
- Devices linked after closing are excluded from that week's rewards. Current opt-in is checked at first settlement. The first request after closing atomically freezes all previous-week results; no cron/service uptime dependency. Late scores or links cannot modify a frozen award. Claim during the following week; server only accepts the immediately preceding week.
- Wallet row lock, unique ledger event key and transactional snapshot markers serialize concurrent/retried payouts. Rank, reward amount, user ID and time are never accepted from the browser. Test-only clock helper is revoked from clients. Live Auth session validation is required for every request.
- Added Korean/English account and ranking-page cards, guest signup teaser, refresh/claim/claimed states, history labels and help. Previous classic Apple cards appear only if a member has relevant records, linking to legacy rankings rather than pretending the retired mode is playable.

## Friend puzzle links

- `/friends/` and `/en/friends/`: create a level 1–600 link, share/copy it, and compete on the exact same seed and move limit for 7 days. Guest participation, up to 5 new links/device/day and 60 starts/device/hour. No automatic messages sent to anyone.
- Dedicated private tables, device-capability proof and service-only RPC; public Edge replays every move with frozen rules 7 (`friend-core.js`). Accepts no client score/stars and rejects inventory boosts. Finish is token/player bound, best-score-only and idempotent.
- Link board lists verified clears by score, stars, then fewer moves; ties share rank. Displays only nicknames/results and own-rank flag, no player hashes/session IDs/tokens. Names/results are explicitly disclosed as link-visible before creation/play. Link pages are noindex; URLs contain only random challenge UUID, no auth secrets.
- Reuses existing puzzle animations/audio in a generated variant with a separate per-link save key. No normal stage unlock requirement, star-wallet awards, random inventory drops, GP, hearts or normal leaderboard submissions. No random-board offline fallback. Unfinished own friend runs can resume. Client retains a bounded retry queue.
- Entry links added to normal puzzle controls and a small row below the existing slim homepage game banner. Header language switch preserves the challenge ID. Normal puzzle engine and Edge were not modified.

## Deployment and verification

Supabase migration `weekly_rewards_and_friend_puzzles` applied. `dailykit-friends` Edge v1 active, using its own device-capability auth (JWT gate disabled, like the existing guest game endpoints). No native binary rebuild; trusted HTTPS game portal receives this web update. Actual physical-device/native share-sheet testing was not performed.

- SQL tests: week boundary before/exact Monday, snapshot permanence, precise GP, repeated claims/deadline, unique stages, assisted exclusion, wrong owner, revoked session, service-only score writes, same seed for two devices, Korean names, best-result retention, challenge expiry, link privacy and creation limit. Fixtures rolled back.
- Live Edge HTTP: create, start from two device identities, same board, deterministic clear replay, server-calculated score, own/link rank and duplicate submission passed. The one live QA challenge was deleted by exact ID/name; no real member balances or game progress changed.
- Client tests: `verify-weekly-ui.cjs`, `verify-friend-game.cjs`, `verify-friend-edge.cjs`; membership, cloud sync, native bridge, league, daily missions/activity, puzzle ranking, heart UI and reset regressions passed.
- Browser demo-only QA: Korean 375px friend page content/client 375/375, 64-cell board width335; account weekly cards content/client360/360. English creation and reward labels checked. Temporary QA pages removed before packaging.
- Security advisor retains the existing leaked-password warning; the five new private backend-only tables add intentional RLS/no-policy info notices (22 total), no new warning class.
