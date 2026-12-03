# Korean lunar converter — 2026-10-11

Added /lunar/ and /en/lunar/ under time/date, with solar-to-lunar and lunar-to-solar, explicit regular/leap month input, device-today shortcut and inline validation. Bundled korean-lunar-calendar0.3.6 (MIT) with source/license links; this is a library-based conversion, not a live KASI or officially certified result. Inputs are local and not persisted or transmitted.

Supports package ranges: solar1000-02-13 to2050-12-31; lunar1000-01-01 to2050-11-18. Validate exact returned input date and leap-month flag: package silently treats nonexistent leap months as regular months, so wrapper rejects that case. Historical conventions and lunar-birthday leap-year ambiguity disclosed. Existing Saju engine unchanged.

Verified: known solar/lunar fixtures (2017 leap month5,2025 Chuseok,2026 lunar new year), both range endpoints, invalid dates/ranges/nonexistent leap months,372 modern round trips, route/locale tests;55 tool lists,134 sitemap pages, bilingual static help and night-mode control. No real mobile/browser visual test available.
