> Historical single-board rules. Current public routes use the progressive stages documented in APPLE_STAGE_REVIEW.md. The original core/endpoint/records are retained for compatibility.

# Tool Pals Make 10 / 도구친구 사과게임

Public routes: `/apple/`, `/en/apple/`. Added to the existing compact four-link home game hub and both existing game lobbies. Existing main logo, fortune banner, games and toolbox progress are preserved.

## Rules and interaction

Six existing pixel tool characters, cosmetic only. Each run creates a seeded 8-column, 10-row board of 1–9. Drag any rectangle whose nonempty values sum to 10; one point per removed character. Empty cells can be included; there is no falling or refill. Two minutes, no pause on tab switches. Ends at timeout, no possible rectangle, or explicit finish confirmation. The same board dimensions apply on desktop/mobile. Best score wins; ties use shorter elapsed round time, with exact ties sharing rank.

Pointer capture and touch-action:none keep gestures on the board. Two-corner tapping and arrow/Enter keyboard controls are supported. Selected sum is visible, green at 10. Persisted cell nodes animate removal without board replacement; reduced-motion users get immediate clearing. Board width responds to both viewport width and height. Saved active run replays on reload and counts time away. Old pending animation callbacks cannot clear a fresh board.

Nickname is public and reuses the existing game preference. Character selection, local best and active round use `haru-apple-v1`. Online verified runs use the existing random `haru-game-device-v1` identity. No account. Offline starts are explicitly local practice. Failed online result submissions queue in `haru-apple-pending-v1` (max 20) for retry within one day, on reconnection or opening rankings. Queue uploads share one promise so rankings wait for the active upload. Clear browser data removes device linkage but not public server records. The privacy page explains the data and deletion contact.

## Backend

Existing Supabase project `ndyiuefcvhnqnfdziacv`; new function `dailykit-apple` (version 1), independent of the puzzle and challenge endpoints. Migration `apple_verified_leaderboard_v1`; private `dk_apple_sessions` and `dk_apple_scores` with RLS and no anonymous/authenticated direct privileges. SECURITY INVOKER RPCs restricted to service_role. No client service secrets.

Start authenticates a 256-bit device capability and issues a UUID session capability, random board seed, saved nickname/character. Finish verifies both device/session hash, one-day expiry, elapsed limits and replay using exactly the browser `apple-core.js`. Invalid sums, out-of-board selections and invalid timestamps are rejected. Client-supplied scores are ignored. Atomic row locking consumes each session once and conditionally updates the personal best. Board exposes public display data only: TOP 10, my rank and neighbors. Sixty starts/hour/device limit; 16 KB request cap. verify_jwt:false is intentional because this function performs its own capability authentication, not Supabase Auth.

This is a casual leaderboard, not bot-proof or suitable for monetary prizes. Device identities can be regenerated and an automated solver can produce valid replays. Replay/timestamp sanity checks prevent basic forged scores but cannot prove human play.

Future rule changes must deploy the matching shared core to the edge function; version/isolate leaderboards for incompatible rules.

## Verification

- `verify-apple.cjs`: 300 seeds / 6,004 accepted rectangles, reversed corners, holes, immutable board clearing, deterministic replay, no-moves detection, invalid/time limits, localized routes/assets and four-link home banner.
- `verify-apple-ui.cjs`: six character selection, nickname validation, server seed, touch drag/two-tap/keyboard, pointer cancellation, stable nodes/removal effects, timeout, exact replay submission, global/my/nearby rank, name escaping, offline practice/pending retry and active restore.
- Existing puzzle UI/ranking and interaction feedback tests passed; 270 pages retain global navigation feedback, game board opts out of distracting generic tap flashes.
- Real edge E2E: start, invalid name/sum/future-time rejection, submitted fake score ignored, server-derived score, duplicate finish idempotency, public board with no device hash. Temporary QA row and session removed.
- SQL confirmed RLS true, anon read false, authenticated insert false. Security advisor: only INFO “RLS enabled, no policy”, expected for intentionally service-only tables. Reference: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy
- Browser/device visual QA unavailable in this managed environment; no claim of an iPhone visual test. Responsive geometry and interactions verified in source/DOM tests.
