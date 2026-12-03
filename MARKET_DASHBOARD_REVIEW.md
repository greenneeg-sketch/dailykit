# Market overview / 시장 한눈에 — 2026-10-17

New route /market-dashboard/ and /en/market-dashboard/. Registered as tool 57 in the home primary collection, Money & markets category, semantic search, sitemap, direct-launch manifest and pixel mascot system. The pixel monitor mascot is repo-native SVG matching the existing icon system.

Four accessible tabs: Korean market sources; global quotes/futures; Korean flows/filings; risk/rates. Korea tab is default on Korean pages; global tab on English pages. Favorites pin original-source cards within their section, locally on this browser. External links remain available if the widget fails.

Quotes use TradingView's official embed-widget-market-quotes.js with width 100%, localized theme, one active widget, visible TradingView attribution and original links. Requests are started only for Global/Risk tabs; old callbacks are ignored after switching. Provider scripts/iframes are not precached. Reload time is not reported as quote time. Offline, failed scripts and possible content blocking have explicit statuses. Widget rendering and per-symbol availability could not be verified in a real browser; no claim of 10-second real-time coverage.

Global coverage is labelled precisely: S&P 500/Nasdaq 100/Dow CFDs, EWY Korea ETF and SOXX semiconductor ETF, WTI CFD, USD/KRW and Bitstamp BTC/USD. These are not mislabelled as CME or KRX futures or as the SOX cash index. CME NQ/ES/WTI futures links show the original product pages. TradingView's public widget market listing does not establish KRX real-time widget coverage, so KOSPI/KOSDAQ, Samsung, SK hynix and leverage ETF are explicit source shortcuts rather than unsupported embedded symbols.

Investor net flows open KRX's official investor trading screen. Short selling/net positions and KOSPI200 night-session data open KRX with menu paths. Margin/lending sources open KOFIA FreeSIS; filings open FSS DART. These statistics are NOT automatically ingested or represented by copied screenshot values. NPS holdings and Binance equity perpetuals are not implemented. Direct numeric integration for restricted/authorized data remains outside current coverage.

Risk/rates widget requests VIX and US10Y/US02Y. FRED original daily-series links accompany it. The yield spread calculator uses manual same-date inputs, no defaults disguised as current yields; output is 10Y minus 2Y in percentage points. Missing, non-finite and out-of-range inputs are rejected.

Sources reviewed: https://www.tradingview.com/widget-docs/widgets/watchlists/market-overview/ ; https://www.tradingview.com/widget-docs/widgets/watchlists/market-quotes/ ; available-markets Asia/Pacific and North America; https://data.krx.co.kr/contents/MDC/MDI/outerLoader/index.cmd?screenId=MDCSTAT022 ; https://freesis.kofia.or.kr/stat/main.do ; https://fred.stlouisfed.org/series/T10Y2Y ; https://fred.stlouisfed.org/series/VIXCLS . Official embed script fetched HTTP 200, application/javascript.

Checks passed: 57-tool registry bilingual parity, route/manifest/sitemap and semantic search; accessible-tab configuration, lazy embeds, stale callback isolation, correct CFD/ETF unit labels, official source links, yield spread boundaries; 266-page interaction feedback, existing Binance country tabs and compound/FX/gold/Morse smoke checks. Browser/real-phone visual QA unavailable.


## Overview update — 2026-10-17
- Both locales now open Overview first, combining 8 global and 3 risk/rates TradingView symbols. Widget-only quotes remain inside the provider embed with attribution; CFD labels stay explicit.
- Native Binance spot USDT table uses the documented market-data-only ticker/24hr endpoint and shared HaruCrypto parser. Five-symbol HTTP 200 and Access-Control-Allow-Origin * verified. No third-party private application endpoint is used.
- 30-second visible Overview refresh, 10-second request throttle and timeout. Per-row provider closeTime, rolling 24h basis, USDT label, partial response, stale/offline handling. No synthetic values. BFCache restores polling.
- Korean market/flow coverage remains official source links, not numeric data. No claim of completing domestic quotes or redistribution permissions.
- Browser visual QA unavailable: control-browser skill not installed in this managed environment. Node DOM simulation covers tab switching and quote success/error/recovery; live network probe covers endpoint response, not regional browser availability.


## Risk/rates and mobile repair — 2026-10-17
- Risk/rates no longer depends on TradingView TVC symbols. FRED official graph images show DGS10+DGS2, T10Y2Y and VIXCLS over the latest six months, clearly labeled daily (not live). All three remote URLs returned HTTP 200 image/png; source links and per-image error states remain visible.
- Global/Overview use individual Single Quote widgets on screens <=600px instead of a wide multi-column widget. Desktop keeps the table. Risk symbols removed from Overview to avoid retaining the reported failing embed there.
- Overrode inherited table white-space:nowrap, allowed timestamps to wrap, constrained iframes to parent width, added min-width:0 and single-column yield inputs at mobile widths. No page-level overflow hiding to mask cropped content.
- DOM simulations verify chart series, loading/error handlers and mobile quote layout. Visual browser QA remains unavailable in this environment.
