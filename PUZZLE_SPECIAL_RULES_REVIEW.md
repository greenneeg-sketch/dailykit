# Board-created special-item rules, revision 2 (2026-10-24)

- Horizontal four-match creates a column-clearing rocket; vertical four-match creates a row-clearing rocket. Item art already follows the stored row/column type.
- A five-match star toolbox swapped with a regular tile clears every tile of that color/type. A solo activation or chain activation chooses the most common color, with a stable tie-break. Refilled tiles can naturally contain that type again after the clear.
- Star toolbox + plane/row/column/bomb still converts and activates eight random positions. Star + star still clears the entire board.
- A normal bomb expands from radius 1 (3×3) to radius 2 (5×5). Double bomb expands to radius 3 (7×7); rocket + bomb expands to a five-wide cross. Edges are clipped by the actual board. Animation metadata carries the real radius/width; beams do not render outside their valid rows/columns.
- Inventory boosters, saved counts, levels, rewards, motion/audio controls and offline behavior are retained. Korean/English help explains the new rules. SW cache v79 includes the frozen legacy engine.

## Existing ranked games and backend
- Preserves the exact previously deployed replay engine as `puzzle-legacy-core.js`, using the source retrieved from live Edge Function v3.
- New clients request `rules:2` at start. Server-issued secret capabilities use an `r2.` prefix, whose complete value is still hashed and authenticated against the stored session before choosing a replay engine. The prefix cannot be changed without invalidating authentication.
- Old clients and previously issued capabilities use the frozen engine. The updated frontend delegates old in-flight ranked moves to that same engine and displays an explanation; new games use updated rules. Pending legacy uploads therefore remain verifiable.
- Edge Function v4 deployed with both engines. No table/schema/RLS/auth configuration changes. No user record reset.

## Validation
- Targeted tests for four-match creation in each orientation; swapped-color clearing in either swap direction; eight-copy activation for all partner types; exactly 25 central bomb targets, 49 double-bomb targets, and five-wide rocket/bomb metadata.
- Compatibility: old online seeded replay behavior matches the frozen engine at all 600 stages (two turns each). New r2 capabilities use new effects.
- Random simulation across 600 stages × three seeds: 46,622 resolved turns, 438 random-play wins, up to nine cascades. Playable/stable boards, gravity, move consumption, special creation/activation and saved-board repair passed. This is not a human win-rate estimate.
- Existing expansion, UI, inventory persistence/consumption and ranking tests pass. Legacy compatibility tests explicitly exercise the legacy capability path; current-rule tests assert the requested new effects.
- Live API: old-rule level120, new-rule level120 and600 starts/replays/finishes accepted with exact computed scores/stars. Duplicate finish is idempotent. Tampered capability versions and unsupported rule versions rejected. Removed only this test device's two distinct stage-score rows and four sessions afterwards.
- Browser: horizontal match creates a vertical rocket; real pointer drag swaps the star with a regular tile; bomb cleans 25 prepared dust cells. Three 375px test views have no horizontal overflow. The QA harness isolates storage per scenario and was removed before packaging. Screenshot in `docs/puzzle-special-rules.jpg`.
