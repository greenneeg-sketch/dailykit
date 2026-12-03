# Member hearts — 2026-10-28

## Behavior
- Members start with five base hearts. Server time regenerates one every 900 seconds, capped at five, preserving partial intervals below the cap.
- Online starts of puzzle, stage sudoku, apple stage, classic apple (if used), and challenge reserve one heart. Base hearts are used before extras. Resuming an existing board does not reserve again.
- A server-verified eligible completion refunds its original heart source once, even when the GP replay daily cap has been reached. Puzzle/sudoku completion qualifies; apple >=1 stage, classic >=10 points, challenge >=3 missions and >=1000 points. Failed/abandoned/inventory-assisted puzzle runs do not refund.
- Members can select free practice (no heart debit, GP, or global score). Empty-heart dialog offers buying, free practice, or cancellation; buying can resume the pending start. Guest tools, games and existing device rankings remain available. Live duels, random sudoku practice and friend/practice challenge are unaffected.
- One extra heart costs 20 GP. Extras are shown as +N, separate from the recoverable base. Confirmation precedes spending. A retry reuses its per-account request UUID, retained until a definitive response; no duplicate charge.
- Account and KO/EN game pages show hearts, recovery countdown, purchase action and folded rules. GP ledger now renders negative purchase entries. Updated terms/privacy. PWA cache v89.

## Data/auth
`dailykit_member_hearts` migration adds owner-readable public.dk_member_hearts and server-only private.dk_heart_runs. No client insert/update/delete privileges on either heart balance or reservations. All writes go through a public invoker wrapper into a private definer with UID, live auth session and saved-profile checks. The fixed whitelist chooses the existing game table; session ID, hashed device capability and hashed token must match an unused recent game. The wallet row serializes purchases, reservations and GP reward settlement. Reservations have a unique (game,session_id) key, account FK cascade and a refund flag. Purchases and credits share the GP ledger and balance transaction. Heart balances and purchase/run records cascade on account deletion. No new SDK dependency or secret.

## Verification
- Live transactional SQL `game/verify-hearts.sql`: initial five, consumption, duplicate reserve, empty, insufficient GP, purchase/retry, base/extra refunds and deduplication, invalid capability, cross-account access, owner RLS, partial recovery, cap, no client mutation, anonymous RPC denied, exact signed ledger. All fixtures rolled back.
- Previous `game/verify-gp.sql` and `game/verify-gp-streak.sql`: passed after migration (one tool requestState error retried once successfully).
- Node UI suites: hearts, GP, attendance and membership passed. Syntax and duplicate-ID/script checks passed.
- Browser QA: guest puzzle and account navigation, 375px iframe (360px usable client/scroll width, no horizontal overflow), local simulated account purchase (+1, -20 GP), empty-heart purchase returns to challenge. Local QA-only adapter/crypto stub was removed before packaging; production uses HTTPS Web Crypto for hashing.
- Browser tested member flows with a local simulated adapter; actual server authority tested through SQL. No real member was signed in or charged by QA.
- Security advisor: expected server-only RLS/no-client-policy info (16 tables), pre-existing leaked-password-protection warning; no newly exposed definer or client-write warning.

## Operational notes
- Apply base GP migration, attendance streak migration, then hearts migration on a fresh environment. Rebuilding membership runs build_hearts.py to keep generated account UI in sync.
- Older clients and guest ranking APIs remain compatible. Hearts are a member online-challenge mechanic, not an access-control barrier on the public device-based game APIs. Guest/legacy results may still enter existing rankings. No claim that hearts are unbypassable gating.
- If a start debit commits but its response is lost, the uncertain run may cost a heart; it never grants GP from local results. Purchases retry idempotently. A completed verified run can settle on reconnection through the existing account-bound reward queue.
- No Expo/native binary was rebuilt; this release is the web/PWA.
