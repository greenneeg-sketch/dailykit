# Puzzle item targeting and anchored locks

Rules 6 separates genuine matched clears from item hits. Crates open from direct item hits only; ordinary matches still open adjacent crates. Planes prefer locked tiles, unlock the shell while preserving the character, and a swapped plane clears its swap partner. A solo tap launches only the plane. Locked/boxed tiles remain anchored through gravity and shuffles and render above falling neighbours.

Rules 5 is frozen in puzzle-v5-core.js. Existing runs and ranking replays retain their original rules; new runs use rules 6. Supabase dailykit-puzzle version 10 accepts both and service-worker cache haru-v85 includes the new frozen engine.

Validation: verify-puzzle-flight.cjs passed 600 stages / 15,930 turns / 991 flights and 3,000 frozen-engine replays. verify-puzzle-flight-ui.cjs checks anchored contents and sprite identity through an animated clear below a lock. Existing UI and inventory UI suites passed. Live ranking API verified rules 5 and 6 completion score replay, idempotency and modified-token rejection; temporary QA sessions/scores were removed. Browser drag of a plane confirmed 80 points for the plane + swap partner, 1/9 locks released and 0/13 boxes opened, retaining the green pencil at row 4 column 4. Screenshot: docs/puzzle-flight-fixes.jpg.
