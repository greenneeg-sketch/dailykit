# Make 10 progressive solvable stages

Current routes `/apple/` and `/en/apple/` now launch a 20-stage challenge. The six character choices, touch dragging, two-corner tapping, keyboard input, removal effects, sharing and offline practice remain. Main entry stays in the compact four-game banner.

## Board generation and progression

`dist/apple-stage-core.js` is shared verbatim with the new `dailykit-apple-stage` Edge Function. It peels rectangular groups from an occupancy mask and assigns positive integer compositions summing to 10 to each group. The saved peel order is a constructive proof that all cells can be removed. This holds for arbitrary sparse masks as well as new boards. The last 2–3 cells use their geometric bounding rectangle, not their numeric index endpoints.

Different player choices can disrupt the original proof. If no valid move remains, the same remaining cells are given new solvable numbers, with no restored cells or duplicate scoring. This is explained in the visible help. The stage therefore cannot end merely because of an impossible remainder.

20 stages: 8 columns throughout, initially 4 rows (32 cells), adding a row until 10 rows (80 cells) at stage 7. Larger stages favor combinations with more small values. Per-stage time is max(40, 90 - 3×(stage-1)) seconds. Clearing all cells advances automatically after a 700 ms transition; a fresh budget begins after that transition. All 20 cleared ends in victory. Manual finish and per-stage timeout submit the current result. Time away from the page continues counting. Every accepted move and any repair is deterministic; the server reconstructs completed stages, total removed cells and elapsed constraints.

UI handles changing row geometry, touch coordinates, hidden cells and keyboard bounds. Persistent cell nodes are retained. Stage overlays mask transitions. No entry is accepted during clearing or the transition. Reload reconstructs the exact state from the replay and counts elapsed wall time; finished runs restore directly to results.

## Ranking and retained records

New keys `haru-apple-stage-v1` and `haru-apple-stage-pending-v1`, new server tables `dk_apple_stage_sessions` and `dk_apple_stage_scores`, new RPCs `dk_apple_stage_finish` and `dk_apple_stage_board`. Ranking order: completed stages descending, score descending, elapsed ascending. Equal records share rank. Atomic session consumption and best-only upsert avoid duplicate/lower replacement. RLS on, anon/authenticated direct access revoked, service-only SECURITY INVOKER RPCs. Function performs device/session capability authentication with verify_jwt:false.

The prior `dailykit-apple` endpoint and its private tables remain untouched. Existing local classic records stay in their original key, appear as a separate legacy best, and the new rankings dialog has a switch to show the previous single-board global rankings. The two rule sets are never combined. Existing pending classic runs remain retained in their original key, not reinterpreted as stage replays.

New stages also preserve cached/offline practice; online runs queue for retry up to one day. Service worker v67 precaches the new core and UI. Builder output and cache entries are idempotent and verified. Privacy text now includes stages cleared.

## Verification

- 4,000 generated boards: replaying each constructed solution empties every board.
- 60 complete 20-stage runs using a different greedy solution: 20,586 moves and 403 deadlock repairs; exact server/browser replay, no stranded boards.
- Every sparse mask size 2–80, including odd counts and non-monotonic coordinate bounds.
- Timestamp/deadline/transition rejection, automatic stage advancement and ranking comparison.
- DOM tests: touch drag, taps, keyboard, stage transition lock and larger board, stable/removal nodes, timeout, active restore, offline queue/retry, escaped rank names.
- Existing classic tests and 270-page interaction feedback tests passed.
- Real endpoint test: completed stage 1 reconstructs 32 points and 1 stage despite fake client score/stage claims; invalid/future replay rejected; duplicate finish idempotent; lower run does not overwrite best. QA score/session rows removed.
- SQL confirms RLS true, anon SELECT false, authenticated INSERT false. Advisor reports only intentional INFO RLS-with-no-policies for service-only tables. https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy
- Actual browser/iPhone visual QA unavailable in this managed environment; no physical-device test claimed.

## Multiplayer feasibility — historical planning (implemented subsequently)

Live matchmaking is now implemented separately; see APPLE_DUEL_REVIEW.md. The following is the earlier design investigation. The user also asked whether visitors can compete on one board. This is feasible with Supabase Realtime Broadcast/Presence, validated against official current docs. No multiplayer lobby or presence count is exposed by this release.

Suggested next mode: opt-in “Find a match”, two humans share one board, first server-accepted valid rectangle earns those cells, common 120-second clock, larger removed count wins. Invite links provide friend matches when concurrent traffic is low. Both clients need synchronized server state; an atomic room revision/row lock resolves simultaneous or overlapping claims. Realtime messages notify both players; server-authoritative updates avoid trusting another browser. Handle countdown, reconnect/forfeit, stale gestures, no-opponent timeout and no simulated opponents presented as humans. Use dedicated duel records, not the solo leaderboard. Account-free UI can be retained with appropriately authorized room capabilities/anonymous sessions; realtime channel authorization must be designed before exposing private rooms.

Official docs: https://supabase.com/docs/guides/realtime/presence and https://supabase.com/docs/guides/realtime/authorization
