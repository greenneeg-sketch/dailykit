# Separate highest clear from ranked clear count — 2026-10-29

Puzzle leaderboards previously labelled the count of scored levels as a stage number. A player with verified scores on 64 distinct levels could already have cleared level 80. Inventory-assisted clears intentionally earn no ranked score, so the totals are different concepts.

- Add `highest_level` to device/member puzzle rows, calculated from verified puzzle scores plus trusted assisted-clear receipts. The existing `levels`, score, stars and ranking/tie order are unchanged.
- Add `my_highest_level` for the requesting device/member even when there is no scored leaderboard entry. Assisted-only clears do not create a fabricated ranked row.
- Member week filters still use weekly scored results/counts; highest clear is explicitly labelled as all time. Member progress merges linked devices and respects existing opt-in for public rows. No device, account or capability identifiers are added to responses.
- KO/EN device and member screens distinguish highest cleared level from ranked clear count. Device-local progress is separately labelled. Highest clear means a completed, server-verified level, not the current in-progress level or unverified/offline history.

Live checks confirmed 구구리: highest verified clear 80, scored levels 64, score 492840, unchanged rank at inspection. No scores, balances or save data were modified.

Verification: live transactional fixtures checked assisted clears, unchanged scores/stars/rank order, unverified exclusion, cross-device merge, weekly scored counts with all-time highest, assisted-only self progress and anonymous privacy; fixtures rolled back. Device/member UI tests include a highest clear of 80 alongside smaller ranked counts. Existing gameplay rules are unchanged.

Migration: `game/puzzle-ranking-progress-labels.sql`. Before definitions: `game/puzzle-ranking-before-progress-labels.json`. Test: `game/verify-puzzle-ranking-progress.sql`. Web cache v96. This is a live web game update; native APK rebuilding is unnecessary.
