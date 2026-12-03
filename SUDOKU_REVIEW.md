# Sudoku and temporarily paused toolbox

## User-facing behavior
- The fourth home mini-game entrance is now Sudoku, in Korean and English. Puzzle/Make 10 room links point to Sudoku. The challenge room button and old `/play/#toolbox` entry redirect there too.
- Existing room ownership, positions, character growth, missions, shared star wallet and game records are retained. Room code remains behind `TOOLBOX_PAUSED`; the challenge's room-oriented engagement lobby is hidden. No existing storage keys are cleared or migrated.
- `/sudoku/` and `/en/sudoku/`: four difficulty groups with 30 stages each, 120 total. Every group's first stage is accessible; subsequent stages unlock locally in order. Each group reduces clues through five sub-bands.
- Random practice per difficulty, immutable givens, same-digit/peer highlights, duplicate marking, manual pencil notes, erase, undo, up to three hints, keyboard controls, hide-board overlay, local autosave/resume and completion stars.
- Stage boards are catalog v1 and must not be regenerated after release without versioning. Difficulty is based on clue budgets, not a formal human-solving-technique grade. Individual perceived difficulty can vary. Every catalog and random-practice board is checked for a unique solution.
- Completed stages earn 3/2/1 stars for 0/1/2–3 hints. Undo does not refund a hint. Ranked time includes all elapsed time, including hidden/background time, plus 30s per hint. Random/offline runs stay local.

## Rankings
- New `dailykit-sudoku` Edge Function, custom random device identity + per-session secret capability, matching the existing no-sign-up games. No service credential enters the browser.
- Private RLS-enabled `dk_sudoku_sessions` and `dk_sudoku_scores`; anon/authenticated table and RPC access revoked. All RPCs SECURITY INVOKER with empty search path.
- Finished grid must preserve catalog givens and satisfy all rows/columns/boxes. Server computes time, hint penalty and stars. Session lock makes hint IDs and finish retries idempotent. Hint cap three; sessions valid for seven days. Start rate limit 60 per device/hour.
- Overall/difficulty: completed stages, then best star total, then sum of fastest stage times. Per-stage: fastest time, then stars. Top ten, my rank and nearby ranks are shown. This validates submitted board/time, not proof against external solvers or prior knowledge of a fixed stage.
- Failed uploads queue locally, retry on reconnection or ranking refresh; expired sessions retain local results. Nicknames are validated and HTML-escaped. Privacy pages explain the additional data.

## Verification (2026-10-23)
- `verify-sudoku.cjs`: 120 distinct catalog boards each with exactly one solution, independent row/column/box unit checks, decreasing clue budgets, 48 generated practice boards, invalid grids, bilingual entries and hidden room navigation.
- `verify-sudoku-ui.cjs`: start, immutable clues, notes/erase/undo, duplicate flags, stable 81 nodes, non-refundable hints, pause/resume, local save/resume, corrupted state recovery, completion/unlock, upload queue, escaped rankings/dialog return, offline practice and unchanged room/wallet storage.
- Existing puzzle UI/rank and Make 10 stage UI tests pass.
- Live backend tests for stages 1,31,120: ownership rejection, malformed names/stages and unfinished grids rejected, hint cap and duplicate hint IDs, authoritative hint penalties/stars, duplicate finish, overall/difficulty/per-stage ranks. Removed only the generated QA device's three score/session rows afterwards.
- RLS/grants/function privilege checks pass. Security advisor only reports INFO no-policy notices for deliberately private service-only tables.
- Browser QA: Korean input/notes/duplicate feedback/resume, main menu replacement, old room redirect, English 320px lobby/play, Korean 375px play and desktop layout. No horizontal overflow. `docs/sudoku-preview.jpg` shows the browser's unranked QA session.
- PWA manifest and service-worker cache v76 include both routes and Sudoku assets. Sitemap includes both languages. Temporary QA wrappers removed before packaging.

## Grid sizing fix (2026-10-23)
- Board has a definite square aspect ratio and nine explicit equal row tracks. Cells fill their track and no longer contribute their own aspect-ratio height.
- Candidate notes are absolutely positioned inside each cell with equal 3×3 tracks, so their intrinsic text sizes cannot expand a row. Native button appearance and iOS text resizing are disabled only on cells.
- Browser stress fixture: all nine candidates in every editable cell. Desktop board 504×504, mobile board 264×264 within a 320px iframe; both have exactly nine rows and no overlapping cells. Heights differ only by subpixel rounding (<0.02px). Typing and erasing preserve dimensions. Screenshot: `docs/sudoku-grid-fix.jpg`. QA fixtures removed before deployment.
- Cache v77 refreshes the updated CSS; game boards, saves and ranking logic unchanged.
