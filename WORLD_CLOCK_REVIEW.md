# Live world clock — 2026-10-19

Implemented the approved world-clock improvements on /world/ and /en/world/. Live digital clocks render immediately and refresh on aligned seconds. Seven existing cities retained; London first in English, Seoul first in Korean unless the user saved an order. Accessible arrow controls reorder cities; 12/24-hour format and order save locally. No IP lookup added.

Current and fixed comparison modes are explicitly labeled. A user-entered time uses the displayed device time zone. Invalid dates and nonexistent local hours are rejected. Repeated local hours at DST fall-back use browser Date disambiguation. Clocks use the device clock and browser IANA time-zone data, not an external synchronized clock service. Hidden tabs stop updates; visibility restore and back/forward navigation refresh the display. Live cards are not aria-live to prevent screen-reader announcements every second.

Separate localized title, descriptions, H1, intro and instructions reflect the actual digital-clock feature. Canonical/hreflang preserved. Added idempotent build_world_clock.py after both base/localization builders, translation mappings and service-worker offline cache v64. Standalone module mounted by app.js; loaded before app on both clock routes.

Validated London GMT/BST transitions, midnight rollover, 12/24 hours, saved orders, invalid and skipped local times, active/fixed mode, draft input versus committed time, timer cleanup and localized module ordering. Rebuild is idempotent. Browser/physical device visual QA unavailable; no search ranking improvement is guaranteed or measured by this release.
