# Interaction feedback — 2026-10-17

264 Korean/English pages now share interaction-feedback.js/css. Delegated pointer/touch/keyboard press feedback works on dynamically inserted cards, banners, links and buttons. It uses brightness/outline instead of moving hit targets. Movement over eight pixels cancels the press state; native drag handlers keep control.

Native same-origin page navigation shows an indeterminate top bar, a bilingual destination announcement and aria-busy on the activated link. No artificial navigation delay, click blocking, history rewriting or timer changes. Cancelled events (including banner drags), fragment-only navigation, downloads, new tabs, modifier clicks, mail/phone and external URLs are excluded from page-loading status. A ten-second recovery clears busy state and offers retry wording; pageshow/pagehide/visibility changes clear feedback so back-cache restoration is usable. Reduced-motion mode avoids animation.

The idempotent build_interaction_feedback.py injector is called by Korean, English and game builders. Assets are precached; cache revision is v48.

Validation: shared-script syntax; exactly one include on all 264 HTML pages; idempotent injection; pointer press cancellation; destination and busy state; drag preventDefault; modifier/download/hash/external exclusions; delay recovery and back-cache reset; existing fortune banner desktop/touch drag and 2.5D toolbox regressions passed. Browser/real-phone visual QA unavailable.
