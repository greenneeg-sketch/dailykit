# Weekday fortunes replacing spelling — 2026-10-20

- Retired the spelling UI, worker and unused 14 MB dictionaries. Preserved pencil character sprites used by the games.
- Added `/fortune/` and `/en/fortune/`: 12 star signs, 12 zodiac animals, date selection, Monday–Sunday buttons and Today. Device-local calendar dates; consistent result per date/mode/sign. No birthday or name collection.
- Original bilingual creative text covers overall, money, connections, work/study and rest, plus lucky colour/number/item. The visible note states entertainment, not future prediction; no astronomical/Saju calculation is claimed.
- Added native sharing, clipboard copy and manual-copy fallback; local storage of chosen mode/signs only. Remains usable when storage is blocked.
- Updated both catalogs, curated search aliases, home/category cards, related links, mobile tool catalog, embedded tool pages, install manifests, sitemap/canonicals/hreflang and offline asset list. Old spelling URLs contain noindex redirects and a readable destination link.
- Added code-native pixel mascot and shortcut icons. Source builders retain the replacement on rebuild.

Validation: `node verify-fortune.cjs`, `node verify-search.cjs`, `node verify-puzzle-ui.cjs`, JS syntax and Python compile checks passed. Tested 24 selections across 7 days, leap years, year/week boundaries, deterministic results, both UI languages, mode/date/day changes, copying, invalid dates and storage unavailable. All offline CORE paths exist. No old spelling links remain in active HTML; no old route remains in sitemap.

Browser/mobile visual QA unavailable (no control-browser skill in this managed environment). Native app catalog and packaging source were updated; no Expo binary was built or released in this task.

## Date ranges and birth-year readings
Star-sign options and result headings now include approximate conventional tropical date ranges. Animal options show representative birth years, with a full readable example list below the controls. A separate birth-year selector accepts 1900 through the current device year and uses the actual year in the deterministic reading seed, saved per selected animal on this device. Both result headings and shared text include that year. Known zodiac animals are chosen manually, so early-year births are not forced into a January-1 conversion.

Validation adds different records for every same-animal birth cohort from 1900–2026 on three dates, fixed 1988/2000 Dragon comparisons, year bounds, repeat stability, early-year manual selection and both UI languages. Approximate ranges are selection aids, not astronomical calculations. Boundary notices explain that star-sign boundaries can vary by year/time and that Lunar New Year can change an animal assignment.

Reference: TIME, “Where Do Zodiac Signs Come From?” (2018), https://time.com/5315377/are-zodiac-signs-real-astrology-history/ ; Smithsonian, “2020: Year of the Rat,” https://www.si.edu/spotlight/year-of-the-rat?page=0 .
