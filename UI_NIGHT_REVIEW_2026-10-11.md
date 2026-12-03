# UI and appearance review

Code/structure review: search, task categories and favorites provide clear discovery; tool workspace precedes detailed help; static links remain available. Improvements: 36–38px favorites were small for touch; broad mobile nav>a hiding also hid breadcrumb links; appearance was light-only with fixed light backgrounds in inputs, tables, market/status panels and tool help.

Implemented: a visible localized native select in every header (System / Light / Dark); early theme application before CSS to avoid a bright initial theme; system change tracking; local preference and cross-tab synchronization; storage-denied fallback. No IP or account data is used for appearance. Theme-color and color-scheme update with theme. New script precached, SW version18.

Dark palette covers surfaces, inputs, tables, source links, favorites, badges, bill/financial results, text diffs and Saju panels. Category colors have brighter text and darker tints. Tool images/canvases are not filtered or recolored; exports retain their own existing render colors. Print styles keep key tool content light.

Touch favorites now44px, mobile header wraps at420px, visible breadcrumb links restored, table first column aligns left in help. Existing branding and navigation retained.

Verified: 132 pages with localized control and early initialization; system/saved/manual preferences, media changes, cross-tab updates and blocked storage; text/background contrast for key pairs (15.81 main text,8.55 muted,5.72 primary button,7.78 links); route/calculator/locale and bilingual finance smoke checks passed. These pair measurements are not a complete WCAG audit. No controlled browser or real mobile visual QA was available; no screenshot-based evaluation is claimed.
