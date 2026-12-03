# Friend feedback update — 2026-10-27

## Changes
- Birth year entry updates the calendar-year zodiac animal immediately; changing the animal picks its nearest compatible year. Four-digit range validation, compatible-year suggestions, legacy mismatched saved selections repaired while preserving the birth year. Lunar New Year / start-of-spring boundary limitation displayed.
- Local two-set Korean keyboard converter at /keyboard/ and /en/keyboard/, plus app-tools embeds. Live bidirectional conversion, paste/copy fallbacks, clear/example/swap, no text persistence or network transmission. Dedicated pixel keyboard mascot and PWA icons/manifest.
- Permanent append-only `tool-numbers.json` registry, shared across languages. Existing tools #001–#057; converter #058. Static and dynamic cards and page headings show the same IDs. Number search accepts 58, #058, 58번, tool 58, 도구 #58, and intent aliases include 한영키 / 영타 / keyboard.
- Discovery on home/text category, metadata, canonical/hreflang, sitemap, and offline precache. Cache v80. No game rules, ranking or inventory changes.

## Validation
- `node verify-friend-feedback.cjs`: 11,172 Hangul syllable round trips, representative final consonants/shift keys, nontext preservation, all 58 tool numbers × five search formats × two locales, fortune input handlers, invalid values and legacy selection repair.
- `node verify-fortune.cjs`, `node verify-search.cjs`, JS syntax, XML parse, local precache asset existence, `git diff --check`.
- Browser: live input dkssudgktpdy -> 안녕하세요, swap reverse, 1987 -> rabbit, choosing rat -> 1984, #058 home search yields one correct tool. 375px and 740px frames show no horizontal overflow. KO/EN links verified.

## Rebuilding
Run `python build_friend_feedback.py` after the existing page builders to restore the converter catalogs, IDs, static cards and cache assets. Never renumber/reuse an existing registry ID. Converter core/UI are maintained directly in dist; fortune UI and birth input are maintained in dist/fortune.js and build_fortune.py respectively.

Native Expo binaries have not been rebuilt/released by this web deployment. Converter is available in web/PWA and its app-tools web route.
