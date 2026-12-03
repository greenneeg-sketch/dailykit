# Successful puzzle clears retain hearts — 2026-10-28

Two completion paths were disconnected: inventory use dropped the online session and skipped submission, so a successful assisted run never produced the receipt required for returning its reserved heart. Normal completion also started reward processing without awaiting it, allowing the next start to arrive first.

- Preserve the session and append deterministic boost actions to its replay. The Edge replays swaps and boosts and verifies the clear; assisted runs use a service-only finish RPC that creates a heart-only receipt. They do not write leaderboard scores or earn GP.
- Keep normal verified ranking and GP behavior. The GP claim may return a reserved heart independently of reward eligibility, including assisted clears and the replay GP daily cap.
- Reconcile unreturned, server-verified clears under the wallet lock whenever checking, buying or beginning with hearts. Refund only to the reservation owner and original regular/extra source, exactly once. No client has execute access to the assisted writer or reconcile helper.
- Await completion and reward requests, disable Next/Retry during submission, preserve pending uploads, and flush them before a new online game. Network failures retain the queue for retry.
- Existing assisted runs that already discarded their replay cannot be retrospectively verified from a local stage total. No unverified losses or abandoned games are refunded automatically, and no bulk GP/balance adjustment was made.

Verification: transactional live SQL covered zero hearts → one GP purchase → assisted win → next-stage start without a second purchase; normal wins, no duplicate refund, daily reward cap, missing clear rejection and privilege isolation. All fixtures rolled back. Existing heart tests passed. Edge harness covered rules 6/7 and an assisted replay routed to the heart-only finish. UI harnesses covered retaining boost replay proof, waiting for completion, pending ranking retries and inventory persistence. Previous puzzle-reset checks passed. Security advisors unchanged (17 intentional backend-only RLS INFO, pre-existing leaked-password-protection WARN).

Database migration: `game/hearts-clear-return-fix.sql`. Before-change function definitions: `game/hearts-before-clear-fix.json`. Edge `dailykit-puzzle` v12. Web cache v94. Native games use this live web portal; a new native APK is not required for these game changes.
