# Mystery boxes — 2026-10-28

Rules 4 replaces new-game ice with opaque wooden crates. Hidden sprites have no asset source, palette or accessible colour/name. Closed boxes cannot be swapped, matched, targeted by hidden colour or used in hints. An orthogonal adjacent clear or direct special/booster hit opens the shell, preserving the original contained block and revealing it before gravity. Diagonals do not open boxes; unopened contents remain anchored through falls/shuffles. Wood splinters and an opening sound replace new-game ice effects.

Counts are capped for blocked-cell play. A random free 2×3 region guarantees room for normal matches. Existing shapes, bubble effects, inventories and stars remain. Earlier runs retain original rules; restart/new game uses boxes. Frozen rule-3 core exactly matches the former live engine except its global export name.

Edge dailykit-puzzle v7 authenticates complete r4. capability tokens before selecting its replay engine; rule-1/2/3 engines remain. No database schema, permissions or ranking reset. Cache v83 includes the frozen core and box asset. Native binaries were not rebuilt.

Tests: 600 stages, 15,370 turns, 5,404 openings, 1,800 legacy engine comparisons. Orthogonal/diagonal/direct opening, preserved contents, shuffle/save, hidden matching exclusion, no shell-to-shell opening from a targeted shell alone. UI test verifies concealed sources/palettes/labels, reveal, 64 retained sprites, saved item count. Existing UI, inventory UI, audio and ranking tests pass. Browser neighbour swap opened row 8 column 5 and revealed its original violet robot. Live r3/r4 score/stars/idempotency/tampered token checks pass. Only generated QA records were removed.
