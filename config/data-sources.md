# Data sources

## Selected providers

- FX: ECB Data API, daily official reference rates. No API key.
- Crypto: CoinGecko public API. No API key for the initial prototype; rate limits
  will be respected by the cache layer.
- Stocks: Twelve Data `quote`, using `TWELVE_DATA_API_KEY`.
- Indices: Twelve Data `quote`, using `TWELVE_DATA_API_KEY`.
- Weather: Open-Meteo Forecast API for Stockholm, current conditions plus a
  three-day forecast. No API key; refreshed every 30 minutes.
- NAS: local stub only. The widget contract is ready, but no NAS endpoint is
  queried.

## Important behavior

Market and weather values are cached and rendered with a `source`, `updatedAt`,
and `stale` field. A provider failure must keep the last known value and show
`STALE` rather than silently displaying a zero.
