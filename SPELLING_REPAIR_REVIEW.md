# Spelling reliability repair — 2026-10-19

## Findings
The bundled real Hunspell engine and Korean/English dictionaries correctly suggest `됬어요 → 됐어요` and `recieve → receive` in a Worker-like VM. The user's exact browser failure was not reproduced: hosted asset requests from this environment returned HTTP 403 for both domains, which is not evidence that normal visitors receive the same response.

Confirmed defects: importScripts ran outside the worker error handler; UI lacked Worker error/messageerror handlers, leaving the loading state until the 90-second timeout; every input edit destroyed the worker and forced dictionary reconstruction. Loading and checking had no progress, and the required manual candidate selection was unclear.

## Changes
- Load engine inside the caught request path; report failures including missing/HTML fallback dictionaries and abort stalled dictionary downloads after 45 seconds.
- Cache engine and per-language dictionary promises for the page session; serialize checks; ignore stale UI results after edits.
- Recover the button on runtime, message, dictionary and timeout errors; terminate failed workers for a clean retry.
- Show dictionary/checking progress, clarify candidate selection and no-issue results, disable Apply until usable results exist.
- Increment worker URL and service worker cache version to refresh returning sessions.
- Input stays on device. This remains dictionary spelling, not full grammar/context/spacing correction. Suggestions are not automatically applied.

## Verification
`node verify-spelling.cjs` passes actual bundled engine/dictionaries, correct Korean and English words, typo suggestions, cache reuse, caught engine import failure, and both UI locales with mocked DOM/Worker: correction application, progress, stale results, error/messageerror, timeout and dictionary failure.
`node --check dist/investment-tools.js`, `node --check dist/spell-worker.js`, `node --check dist/sw.js` pass.
No browser/iPhone visual QA available in this environment. No claim of comprehensive Korean grammar support or confirmed reproduction of the user's exact browser error.
