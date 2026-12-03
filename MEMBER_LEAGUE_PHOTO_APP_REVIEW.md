# Member ranking, private profile photo and mobile 0.3.0 — 2026-10-28

## Completed web/backend scope
- KO/EN member leaderboards at /rankings/ and /en/rankings/: five verified game modes, all time/this KST Monday–Sunday week, top 20, own rank and nearby ranks. Existing guest device boards remain available. Account pages and game headers link to the new board.
- Explicit opt-in displays nickname, selected character and purchased frame. Email/bio/photos/UID/device hashes are excluded from board output. Opt-out immediately excludes the account from board queries. Contact/report path is available.
- A random device capability is hashed on the server and permanently linked to one account. Multiple linked devices merge best per-stage scores/stars/time without double counting. New-device linking happens for opted-in members on online game start/reward. A device already owned by another account cannot be claimed by a hash alone or reassigned.
- All-time ranking imports verified device score tables, not browser saves. Weekly ranking uses exact per-run snapshots written atomically by the existing trusted finish RPCs; historical bests without snapshots are excluded from weekly scores. Existing Edge verifiers and game rules are unchanged.
- Optional photo upload crops/resizes to 256px and re-encodes JPEG, removing source metadata; input <=10MB, stored object <=200KB. Fixed owner path in a private bucket, owner RLS, 300s signed display URLs. Private photos are never in public leaderboards. Removal returns to the character portrait. Profile form keeps photo choice when changing nickname/avatar.
- Account deletion Edge dailykit-member v2 removes only the authenticated user's fixed photo path before global signout and Auth user deletion; account tables/links cascade. No service secrets shipped.

## Mobile scope
- Source 0.3.0 uses Expo Router for home, games, online member/game portal, callback and tool deep links. Existing utility shell and export/share/offline runtime remain.
- Latest catalog and dependencies bundled: 54 offline utilities + 4 online market tools. Embedded offline pages exclude account SDK/scripts and ads. New utility dependencies are collected and validated.
- Trusted HTTPS member portal connects to native Supabase Auth. Web portal auth is memory-only; native SecureStore chunks protect session persistence. Google uses external system auth + PKCE. Callback exchange is shared to avoid racing Router and auth-browser return. iOS native Apple sign-in code uses a nonce and ID token. Public publishable key only.
- Native session messages are accepted only from the DailyKit HTTPS origin, never the local HTTP utility runtime. Portal navigation stays on member/game pages, utility links return to the offline toolkit, other pages open externally. Account deletion/signout clears native session through the bridge.
- Native favorites can be explicitly imported in account settings; account restore sends only a sanitized favorites list back to the native shell. No auth tokens are placed in general AsyncStorage or URLs.
- Source download and release instructions are packaged under dist/downloads. These are source files, not an APK/IPA.

## Verification
- Transactional live SQL: opt-in, ownership, device theft rejection, cross-device stage dedup, exact weekly results, rank/privacy/opt-out, photo bucket limits; all rolled back.
- Transactional live SQL finish checks: exact puzzle/sudoku/apple/apple-stage/challenge snapshots and no authenticated-client finish execution; all rolled back.
- Real disposable Auth session: own photo upload passed, foreign path upload and anonymous photo read denied, owner signed URL generated, updated deletion Edge removed stored photo and account. Follow-up SQL confirms zero QA users/photos. Initial QA nickname exceeded existing 12-character limit; shortened fixture then all checks passed.
- UI harnesses: photo normalization/removal/logout, league opt-in/filter/safe-text/opt-out, native handshake/memory auth/external Google/favorites/token bridge. Existing membership, GP, attendance, hearts and styles suites passed.
- Browser guest rank page rendered; KO/EN 375px iframes have usable width=scrollWidth=360. No real member session used for browser QA.
- Mobile ESLint and TypeScript passed. Expo local SDK dependency validation passed; iOS and Android Hermes exports passed. npm peer mismatch was corrected with Expo's SDK-matched react-dom/worklets/reanimated versions. React Native Directory remote compatibility endpoint was unavailable; no physical-device validation is claimed.
- Security advisors: 17 expected server-only RLS/no-client-policy INFO tables, pre-existing leaked password protection warning, no new security warning. Only the intentional public-board private function is executable by anon; private writers remain restricted.

## Explicitly unfinished / external requirements
Update 2026-10-28: Expo login as nangge and linking to existing EAS project 21ac58c7-05c3-46f6-8838-c2d5e2376a94 completed. Android preview APK build 86329bc6-1b55-40f8-96a9-a684d2ee0db4 succeeded using existing remote Android signing credentials, verified on the Expo install page. iOS signing, real-device OAuth/Apple/photo/share validation, TestFlight/Play testing and store submission remain incomplete. Add dailykit://auth/callback to Supabase redirect URLs; configure native Apple provider/App ID and developer capability; connect an existing Expo/EAS project and signing accounts. These are detailed in mobile/RELEASE-0.3.0.md. Existing installed apps do not receive these native changes automatically.

## Migrations and source
Apply GP base/streak/hearts/styles first, then member-league-photo.sql. Pre-change function definitions are saved in game/pre-member-ranking-functions.json. The tie ordering follow-up is reflected in the main migration snapshot. build_membership.py runs the hearts, styles and member-league builders. Cache v91. The project retains its public audience.
