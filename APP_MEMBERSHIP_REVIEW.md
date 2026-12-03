# Membership removed — 2026-10-12

User explicitly removed membership from website and mobile app. Removed generated Korean/English account pages, navigation entries, account/privacy disclosures, browser auth code/config/SDK and license, native email/Google/recovery/deletion/cloud-favorites UI, auth callbacks/session code, provider dependencies/config and unused backend source. No external Supabase project or user records were created/deleted in this task; prior integration was never activated.

Native Account tab is now Settings with appearance and optional recent-history clearing. Device favorites/recent history and search/catalog/WebView tools remain. Storage keys are unchanged, preserving device data. Expo Go/CLI developer account login remains unrelated to app membership.

Checks: 244 static/embedded pages have no account links/auth scripts; account route absent; original134 sitemap URLs retained; route/calculator/locale checks, strict TypeScript and iOS/Android exports passed. Expo source updated to0.1.1. No signed installation files or physical-device visual tests performed.
