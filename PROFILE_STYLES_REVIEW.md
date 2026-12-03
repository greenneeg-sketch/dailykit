# GP profile frames — 2026-10-28

Continues the previously planned profile customization step. Web/PWA only.

- Free Classic toolbox, Mint garden 60 GP, Starlight drawer 120 GP, Clockwork workshop 200 GP.
- All four preview existing character artwork in restrained stepped/pixel frames. No new character files or runtime dependencies.
- Purchase confirmation shows the exact GP price. A bought frame stays in the account; equipping owned frames is free. New purchases auto-equip. The frame appears on the account portrait, shop preview and top account link. Existing public device-based leaderboards are not changed and do not show private account cosmetics.
- Guests can preview frames and follow sign-in CTAs. KO/EN account pages contain the shop, credits/debits have correct ledger labels, and privacy/terms document ownership and account deletion.

## Authority and data
`dailykit_profile_styles` adds public.dk_member_styles with owner-only SELECT RLS, no client insert/update/delete, and a cascade FK to Auth users. Ownership/selected frame are checked together. Public invoker RPC calls a private definer with UID, non-anonymous identity, live auth session and saved-profile checks. The shared wallet lock serializes GP rewards, heart purchases and style purchases. SKU prices are fixed server-side and an expected-price argument prevents price changes during confirmation from spending a newly unapproved price. Unique per-user ledger key style:<SKU> plus ownership prevents duplicate charges. Balance, ledger and ownership/equip changes are atomic. No service secret enters the browser.

## Validation
- Live transaction: default ownership, spoofed price, unowned equip rejection, each price, auto-equip, repeat purchase/no second debit, free re-equip, persistent state, invalid SKU, insufficient GP, owner RLS, denied client writes/anon RPC, revoked-session rejection, exact wallet=sum(ledger). Fixtures rolled back.
- Existing live hearts SQL regression passed after ledger constraint extension.
- Node UI: guest preview/CTA, confirmation before spending, buy/equip, free switching, header/portrait frame, insufficient balance, price-change closes confirmation/requires updated review, logout reset. Existing membership/GP/attendance/hearts UI suites passed.
- Browser: real guest shop renders; local simulated account purchase changes 400 to 340 GP and marks Mint owned/equipped. KO/EN 375px iframe: usable width=scrollWidth=358, no horizontal overflow. Simulated browser adapter removed before packaging. No real member was logged in or charged by QA.
- Security advisors unchanged: 16 intentional server-only RLS/no-client-policy info findings and pre-existing leaked password protection warning. No new security warning.
- JS syntax, generated unique IDs and script inclusion, git whitespace checks passed.

## Maintenance
Apply GP base, streak, hearts, then profile-styles migration on a new database. build_membership.py runs build_hearts.py and build_profile_styles.py. PWA cache v90. No native Expo binary was built. The release adds private account cosmetics, not public account ranking/social profiles.
