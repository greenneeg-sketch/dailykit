# Persistent puzzle inventory

## Behavior
- Five separate inventory items: one cell, row, column, random twelve distinct cells, whole-board shuffle.
- Select an owned item below the board, then tap any cell to use it. Tapping the selected item again cancels. Targeted removal can affect locked/dust cells, and existing board specials chain normally. Inventory items spend one count, not a move. Shuffle preserves score, obstacles and moves.
- A valid ordinary action has a 16% seeded drop chance, with an equal chance of each type; at most one item per ordinary action. The reward emerges from a cleared cell. Invalid actions and inventory item uses cannot produce drops. Counts start at zero, capped at 9,999 per type.
- `boostBag` is added to the existing `haru-puzzle-v1` progress record. Counts and the resulting active board are written together before animation. Restart/map/resume, stage completion and star awards preserve the bag. Storage-write failures cancel the action rather than consume an item. Counts are per browser/device, not synced across devices; browser data deletion also removes them.
- Item-assisted runs save stage progress and stars locally. Their online session is detached and rank submission is explicitly blocked. Existing no-inventory-item replay rules remain bit-for-bit compatible; the deployed Supabase replay verifier and schemas do not change. Board-created rockets/bombs/etc continue to qualify normally.
- Korean and English tray, labels, hints and assisted-record disclosure; five pixel-grid SVG assets cached for offline play. SW cache v78. Builder regeneration preserves the new controls and the previously paused toolbox/Sudoku changes.

## Validation (2026-10-24)
- `verify-puzzle-boosters.cjs`: exact legacy seeded normal replays at all 600 levels; immutable boost input; precise single/row/column targets; twelve unique scatter targets; shuffle; locked cells/dust; stable playable result boards; unchanged moves; seeded drops of all five types; inventory normalization, saved assisted games and inventory after star awards.
- `verify-puzzle-boosters-ui.cjs`: five item selection/cancel/target flows; rapid duplicate taps spend exactly one item; zero counts disabled; save/reload count retention; quota failure cancels spending; actual random drop saved and restored; reward processing retains stock.
- Existing puzzle expansion/UI/ranking tests pass, including animation node retention. Ranking tests additionally confirm assisted results cannot enter the upload queue. Existing Sudoku tests pass after regeneration.
- Browser: row count 3→2 with moves unchanged; shuffle count 3→2; row count still 2 after reload/resume; Korean mobile 375px has no horizontal overflow. QA stock is seeded only in removed temporary fixtures; no gifts/progress are seeded in the deployed product. Screenshot in `docs/puzzle-boosters.jpg`.
