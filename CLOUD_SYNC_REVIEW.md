# Cross-device cloud sync — 2026-10-29

Cloud saving remains opt-in: first connect this device or explicitly restore an account copy. Previously connected devices now resume automatically when the remote revision advances. Existing Supabase owner RLS and compare-and-swap `dk_member_save` are unchanged; no migration or user-data repair was needed.

## Behavior

- Non-game pages pull on login, foreground/focus, online reconnect, same-origin link changes, and at most every 30 seconds while idle. Local changes are checked every 5 seconds. Failed/network requests keep local data for retry.
- Three-way favorites merge keeps additions from both devices and respects removal of a previously shared favorite. Puzzle/Sudoku completed stages keep their best stars and score/time. Personal apple bests use game ordering; history is deduplicated and bounded. No GP, heart balance, rank proof or authenticated secrets enter cloud saves.
- Remote inventory is adopted only when unchanged locally. Concurrent divergent inventory edits stop and request an explicit save choice; counts are never summed. Identical retried snapshots are idempotent. Saving a copy after conflict remains an explicit replacement, with existing confirmation for restore.
- Running game pages upload their local changes but defer changed account snapshots until a non-game/account page. An inline notice links to the account. In-progress boards and local settings are preserved by automatic pulls. Explicit restore retains its existing replacement behavior.
- Revision conflicts refetch and merge, bounded to three CAS attempts. Changes made during a request are rebased without falsely marking them saved. Identity epochs reject stale replies after logout/account changes. Offline unsaved progress prevents logout from discarding it. Guest restore behavior is retained.
- Favorites repaint immediately in Korean/English home lists and pin controls after an automatic pull.

## Validation

`verify-member-sync.cjs`: stage/favorite merges, reset epoch, secret exclusion and active-board preservation; remote-only pull; offline retry; CAS collision; edit during request; item conflict; active-game deferral; late response after sign-out.

Existing membership UI, native member bridge, puzzle reset, member league UI, missions/activity UI, puzzle ranking and heart UI checks passed. `game/verify-member-sync.sql` ran against the live DB in a rolled-back transaction and confirmed own-account isolation and stale revision rejection; no fixture users remain.

Browser QA used explicitly marked demo data, never a real member session. Korean 375px frame had content/client width 360/360 with no horizontal overflow; guidance expands and English desktop labels show automatic connection and successful sync. Temporary QA pages were removed before packaging. Actual simultaneous physical-device/native OAuth behavior was not tested this turn; the existing native portal loads the updated HTTPS web code.

Remaining previously proposed product features: weekly league/season rewards and friend challenge links. These are not part of this sync release.
