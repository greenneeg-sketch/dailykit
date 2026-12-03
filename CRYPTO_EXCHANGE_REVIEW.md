# Crypto exchange tabs — 2026-10-17

Upbit KRW and Binance spot USDT cover BTC/ETH/XRP/SOL/DOGE. Binance uses the official public market-data-only endpoint: https://data-api.binance.vision/api/v3/ticker/24hr with the five-symbol JSON filter. No API credentials or orders. Reference: https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md and rest-api.md.

Country is determined using the existing six-hour haru-country cache and country.is lookup with a 2.2-second timeout. KR puts Upbit first and selects it; other valid countries put Binance first. If country lookup fails, browser language supplies the fallback. Explicit tab interaction wins over a later country response. This applies independently of the page language.

USDT is labelled separately from USD cash and KRW. Binance priceChangePercent is already a percentage and uses rolling 24h; Upbit signed_change_rate is multiplied by 100 and uses UTC midnight daily reference. Table volume units and provider timestamps are source-specific. Time presentation uses the device timezone. Both languages share the same module.

Independent provider data/request state avoids stale request races across tabs. Refresh on visible page at 60-second intervals; minimum 10 seconds between requests per provider. Old values remain visibly marked when refresh fails. No other exchange is silently substituted. Country default failure does not block manual tabs. Offline responses show failure/previous values rather than invented quotes.

Validation: direct Binance live GET with Origin dailykit.site returned HTTP 200, Access-Control-Allow-Origin *, five requested symbols and required price/change/volume/closeTime fields. Pure country/normalization tests, initial crypto rendering, switch Binance/back Upbit, exchange-unit labels, existing compound/FX/gold/Morse smoke/core checks passed. Bilingual include order and offline module inclusion checked. Real browser/iPhone visual QA unavailable.
