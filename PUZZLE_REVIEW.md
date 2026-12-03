# Toolbox Tumble / 도구함 대소동

Independent match-3 game at `/puzzle/` and `/en/puzzle/`, using existing authored pixel characters. No third-party game art, copied boards, account system, network game backend, paid lives or consumable purchases.

## Gameplay
- 8 × 8 board, six tool colors/characters, 30 sequential levels in five chapters.
- Swap adjacent tiles by swipe, tap pair, mouse or keyboard. Invalid swaps cost no moves. Lock cells prohibit direct swaps; clearing on or beside a lock opens it. Dust clears when its cell clears.
- Four straight creates a directional rocket; four in a square creates a helper plane; L/T five creates an area bomb; five straight creates a star toolbox. A special swaps with any neighbor to activate. Two rockets create crossing lines; bomb+bomb clears a 5 × 5 area; rocket+bomb clears three rows and columns; star toolbox+special scatters and activates eight copies of the partner item across the board; double rainbow clears the board.
- Cascades refill with gravity. No available moves triggers a free, stable, playable reshuffle. Free hints, retries, optional synthesized sound, reduced-motion support.
- Goals: color collection, dust, locks or score. Clearing grants one star, with extra stars for >=15% / >=35% remaining moves. Only improvements to the best rating credit the existing device-local toolbox star wallet. Repeated wins do not farm rewards.

## Storage and integration
`haru-puzzle-v1` holds validated stage records, current settled board and sound preference. Moves save before their visual cascade; reloading resumes a stable resulting board. A finished board saved mid-animation resumes into its result. Existing `haru-game-stars-v1` is shared with the original survival game. A storage listener keeps its displayed wallet fresh across tabs. Puzzle reward links use `/play/#toolbox` to open the existing room. Stage and wallet saves are localStorage operations; they are not a cloud transaction. Storage errors are displayed; browser deletion or private-mode restrictions can lose local progress. No cross-device sync.

The home arcade area and original challenge lobby link to the puzzle. Root builders call `build_puzzle.py` to preserve generated pages, entries, manifests and sitemap. The service worker includes both routes, manifests, scripts, CSS and existing sprites. Offline play requires a completed first online cache.

## Validation
- `node verify-puzzle.cjs`: 7,784 accepted turns over 360 seeded runs covering all 30 levels; 186 random-play wins; maximum eight cascades. Stable/playable boards, gravity, move accounting, special creations/combinations, locks, save validation and rating reward dedup.
- `node verify-puzzle-ui.cjs`: DOM simulation of boot, start, hint, tap swap, swipe, suppression of the following synthetic click, autosave, resume, restart modal, win, shared wallet credit, next-level unlock and repeat reward dedup.
- HTML bindings/assets/manifests validated for both locales. All 244 offline precache entries exist.
- Existing game, engagement, room editor, search, market and global interaction regression checks pass.
- Browser visual QA and physical iOS/Android tests could not be run: this managed environment has no control-browser skill. DOM tests do not prove real device rendering, gestures, audio or offline installation.


## Smooth interaction and item expansion (v2)
- The board opts out of the website's generic press/tap ring via data-quiet-interactions. Navigation and ordinary buttons retain their existing feedback. Tile selection updates only the selected classes/ARIA state instead of replacing all board nodes. Routine per-turn praise/status messages were removed.
- Swap animation follows the actual two cells; invalid swaps return without spending a move. Clear and item creation animate separately, then gravity uses a source-to-destination map for all 64 cells, including newly entering tiles. Effects are limited to the board and honor reduced-motion preferences. Plane paths and rocket/bomb/prism effects use native Web Animations; no animation library or external service. Visual rays/events are capped to avoid excessive effects.
- Five native pixel item SVGs replace the old small symbol badges. Horizontal/vertical fours preserve their respective line direction. Squares are detected in candidate checks, refill resolution, initial-board generation and shuffle validation.
- A plane clears itself and one useful target, prioritizing outstanding lock/dust/collection goals. A star toolbox scatters to twelve random cells. Combine with a rocket, bomb or plane to spread eight copies; double star clears the board; double plane selects three targets; plane+rocket/bomb delivers its partner to a useful target.
- New saved fly items validate correctly; old settled boards containing newly recognized squares are reshuffled while preserving moves, score and completed stage records. Wallet and reward logic unchanged.
- Tests cover square/vertical rocket/L-T creation, objective-aware plane targeting, random 12-cell prism, eight-copy combinations for all partner types, plane+bomb, gravity continuity, save migration and opt-out feedback. UI harness exercises the animation path (not just reduced motion), confirms no node replacement on selection, and verifies swap, flight, clear and fall animation calls. No real browser/device visual QA available.


## v57: continuous retained sprites and single-tap items
- Replaced repeated board innerHTML rendering with 64 persistent sockets and 64 retained sprite nodes. Gravity reparents the same sprites using core source/destination mappings; only consumed sprites are recycled for incoming tiles.
- Web Animations use fill:both and cancel only after synchronous position commits. This prevents endpoint snap-back and intermediate blank paints. Swaps 260 ms, clears 240 ms, gravity 300–580 ms. Static sockets use one neutral color to avoid background flashes while characters move.
- Single-tap special activation calls the same core resolution with a=b, costs exactly one move, honors locks. Swipe combines two items; tapping a normal tile then an adjacent item also swaps.
- Stronger row/column beams, area pulse, flight and obstacle-break overlay. Reduced-motion users still see opacity feedback, without translation; previous implementation skipped all effects for them.
- Existing dust/lock stages retained with stronger board visibility, break feedback and map objective labels; no saved stage goals or rewards changed.
- DOM tests verify the exact cell AND sprite objects survive the whole turn; fills are held and cancelled, single-tap consumes one move, reduced-motion feedback is present. Core simulation and five single-item activation tests pass.
- Browser / physical iPhone visual QA unavailable in this environment; smoothness on the reported device is not claimed as verified.

- In-game Animation toggle respects the device preference initially but allows a persisted user override for full animation. Disabled while resolving a turn.

## v58: destruction, directed flight and original synthesized audio
- Normal clears now have anticipation squash/stretch, expanding light rings and colored pixel chips. Effects are capped at 180 live nodes; at most 40 clear cells emit particles, with fewer particles for large clears. Sprites and sockets stay retained.
- Plane leaves its original socket, follows 13 curve samples with a short glow trail, marks its destination and emits impact particles before target removal. Origin stays hidden until refill. Rocket beam expands along its axis; bomb shockwave and prism targets emit particles.
- Gravity accelerates into landing with a small squash and rebound; duration uses square-root distance and 5 ms column offsets. Reduced-motion preference and user override retained.
- Added puzzle-audio.js: original 32-step pentatonic music-box pattern (96 BPM) and distinct synthesized swap, invalid, clear, landing, flight, impact, row/column, bomb, prism/creation and victory cues. No external audio assets. Music/effects independently opt in and persist. Existing effect preference preserved.
- Audio starts on a user gesture, holds its beat across moves, suspends when hidden or on the map, and resumes when active/visible. Voice cap 40, short scheduling horizon, effect throttling and node cleanup. Module included in both locales and offline cache v58.
- Passed UI tests including retained sprites, actual plane curve/target/chip effects, effect cleanup and reduced-motion behavior; audio tests cover opt-in, all cues, stable beat, independent mute and background lifecycle. Interaction tests passed. Core rules unchanged from verified v57.
- No available browser QA capability. Actual iPhone animation feel and speaker balance require device review; do not claim either was visually/audibly verified.

## 2026-10-19 · Puzzle-only color recognition

Six puzzle types now have deliberately separate, saturated families: red clock, yellow coin, green pencil, blue calendar, orange paper, violet robot. `build_puzzle_colors.py` reuses the authored 96px integer-pixel silhouettes with dedicated color ramps and saves only `dist/puzzle-pals/`. Body/face surfaces retain their type color at small tile sizes. This source-native vector work preserves existing main/utility/room artwork.

The puzzle board, collection-goal icons, hero/result portraits and particles share the new mapping. Background color and edge are attached to retained `.tile-art` nodes so color travels with swaps and gravity rather than changing a stationary socket. Special items keep their separate icons. Localized accessible names include the type color. No puzzle rules, saved IDs/progress or leaderboard server changes.

`build_puzzle.py` preserves the asset edition and SW v68 cache on rebuild. Asset contact sheet inspected at 96/44/34px; this is an asset rendering, not an actual browser/device screenshot. Existing puzzle UI and ranking tests passed, including retained sprite movement with matching type color and image; deterministic rebuild and localized asset references checked. Browser/iPhone visual QA remains unavailable in this environment.
