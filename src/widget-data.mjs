import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const configPath = new URL("../config/widgets.json", import.meta.url);

export async function loadWidgetConfig() {
  return JSON.parse(await readFile(configPath, "utf8"));
}

function quote(value, source, now, extra = {}) {
  return {
    value,
    source,
    updatedAt: now.toISOString(),
    stale: false,
    ...extra
  };
}

function pendingQuote(symbol, now, extra = {}) {
  return quote(null, "not-fetched", now, { symbol, stale: true, ...extra });
}

export function createNasStub(now = new Date()) {
  return {
    online: quote("ONLINE", "stub", now),
    storageUsed: quote("—", "stub", now),
    storageAvailable: quote("—", "stub", now),
    status: "stub"
  };
}

export function createNetworkPlaceholder(now = new Date()) {
  return {
    download: quote("—", "not-configured", now),
    upload: quote("—", "not-configured", now),
    status: "not-configured"
  };
}

export function createEmptySnapshot(now = new Date(), config = null) {
  return {
    generatedAt: now.toISOString(),
    nas: createNasStub(now),
    network: createNetworkPlaceholder(now),
    stocks: (config?.stocks || []).map((item) => pendingQuote(item.symbol, now, { name: item.name })),
    fxCrypto: (config?.fxCrypto || []).map((item) => pendingQuote(item.symbol, now, { kind: item.kind })),
    marketSummary: (config?.marketSummary || []).map((item) => pendingQuote(item.symbol, now, { name: item.name }))
  };
}

export function buildEcbDailyRateUrl(currency, { lastNObservations = 1 } = {}) {
  const code = String(currency).trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) throw new Error(`Invalid ECB currency: ${currency}`);
  const url = new URL("https://data-api.ecb.europa.eu/service/data/EXR/D");
  url.pathname += `.${code}.EUR.SP00.A`;
  url.searchParams.set("format", "csvdata");
  url.searchParams.set("lastNObservations", String(lastNObservations));
  return url;
}

function parseCsvLine(line) {
  return line.split(",").map((value) => value.replace(/^"|"$/g, "").replace(/""/g, '"'));
}

export function normalizeEcbCsv(csv, symbol, now = new Date()) {
  const rows = String(csv).trim().split(/\r?\n/).filter(Boolean);
  if (rows.length < 2) throw new Error(`ECB returned no observations for ${symbol}`);
  const header = parseCsvLine(rows[0]);
  const data = parseCsvLine(rows.at(-1));
  const valueIndex = header.indexOf("OBS_VALUE");
  const dateIndex = header.indexOf("TIME_PERIOD");
  const value = Number(data[valueIndex]);
  if (!Number.isFinite(value)) throw new Error(`ECB returned invalid value for ${symbol}`);
  return quote(value, "ecb", now, { symbol, referenceDate: data[dateIndex] || null });
}

export function buildCoinGeckoUrl() {
  const url = new URL("https://api.coingecko.com/api/v3/simple/price");
  url.searchParams.set("ids", "bitcoin,ethereum");
  url.searchParams.set("vs_currencies", "usd");
  url.searchParams.set("include_24hr_change", "true");
  return url;
}

export function buildAlphaVantageQuoteUrl(symbol, apiKey) {
  if (!apiKey) throw new Error("ALPHAVANTAGE_API_KEY is required");
  const url = new URL("https://www.alphavantage.co/query");
  url.searchParams.set("function", "GLOBAL_QUOTE");
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("apikey", apiKey);
  return url;
}

export function buildTwelveDataQuoteUrl(symbol, apiKey, exchange = "") {
  if (!apiKey) throw new Error("TWELVE_DATA_API_KEY is required");
  const url = new URL("https://api.twelvedata.com/quote");
  url.searchParams.set("symbol", symbol);
  if (exchange) url.searchParams.set("exchange", exchange);
  url.searchParams.set("apikey", apiKey);
  return url;
}

export function buildTwelveDataSymbolSearchUrl(query, apiKey) {
  if (!apiKey) throw new Error("TWELVE_DATA_API_KEY is required");
  const url = new URL("https://api.twelvedata.com/symbol_search");
  url.searchParams.set("symbol", query);
  url.searchParams.set("apikey", apiKey);
  return url;
}

function referenceRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

async function resolveTwelveDataSymbol(query, apiKey, fetchImpl) {
  const payload = await fetchJson(buildTwelveDataSymbolSearchUrl(query, apiKey), { fetchImpl });
  const rows = referenceRows(payload);
  const first = rows.find((row) => row?.symbol && row?.instrument_name) || rows.find((row) => row?.symbol);
  return first ? { symbol: first.symbol, exchange: first.exchange || "" } : null;
}

export function normalizeTwelveDataQuote(payload, symbol, now = new Date(), name = symbol) {
  if (payload?.status === "error" || payload?.code) {
    throw new Error(payload?.message || `Twelve Data returned an error for ${symbol}`);
  }
  const price = Number(payload?.close ?? payload?.price);
  const changePercent = Number(payload?.percent_change);
  if (!Number.isFinite(price)) throw new Error(`Twelve Data returned no price for ${symbol}`);
  return quote(price, "twelve-data", now, {
    symbol,
    name,
    changePercent: Number.isFinite(changePercent) ? changePercent : null,
    previousClose: Number(payload?.previous_close) || null,
    exchange: payload?.exchange || null
  });
}

export function normalizeAlphaVantageQuote(payload, symbol, now = new Date()) {
  const row = payload?.["Global Quote"] || {};
  const price = Number(row["05. price"]);
  const changePercent = Number.parseFloat(String(row["10. change percent"] || "").replace("%", ""));
  if (!Number.isFinite(price)) throw new Error(`Alpha Vantage returned no price for ${symbol}`);
  return quote(price, "alpha-vantage", now, {
    symbol,
    changePercent: Number.isFinite(changePercent) ? changePercent : null,
    volume: Number(row["06. volume"]) || null
  });
}

export async function fetchJson(url, { fetchImpl = fetch, timeoutMs = 10000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, headers: { accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${redactUrl(url)}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function redactUrl(url) {
  const safe = new URL(url);
  for (const key of ["apikey", "api_key", "token", "key"]) {
    if (safe.searchParams.has(key)) safe.searchParams.set(key, "[REDACTED]");
  }
  return safe.toString();
}

async function fetchText(url, { fetchImpl = fetch, timeoutMs = 10000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, headers: { accept: "text/csv" } });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${redactUrl(url)}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function buildPublicMarketSnapshot({ apiKey = process.env.TWELVE_DATA_API_KEY, fetchImpl = fetch, now = new Date(), previousSnapshot = null, includeFxCrypto = true, includeStocks = true, includeMarketSummary = true } = {}) {
  const config = await loadWidgetConfig();
  const snapshot = createEmptySnapshot(now, config);
  snapshot.nas = createNasStub(now);
  snapshot.network = createNetworkPlaceholder(now);
  if (previousSnapshot && !includeFxCrypto) snapshot.fxCrypto = previousSnapshot.fxCrypto ?? snapshot.fxCrypto;
  if (previousSnapshot && !includeStocks) snapshot.stocks = previousSnapshot.stocks ?? snapshot.stocks;
  if (previousSnapshot && !includeMarketSummary) snapshot.marketSummary = previousSnapshot.marketSummary ?? snapshot.marketSummary;

  if (includeFxCrypto) try {
    const crypto = await fetchJson(buildCoinGeckoUrl(), { fetchImpl });
    for (const item of snapshot.fxCrypto.filter((row) => row.kind === "crypto")) {
      const id = item.symbol.startsWith("BTC") ? "bitcoin" : "ethereum";
      const row = crypto?.[id];
      Object.assign(item, quote(row?.usd ?? null, "coingecko", now, {
        symbol: item.symbol,
        kind: "crypto",
        changePercent: row?.usd_24h_change ?? null
      }));
    }
  } catch (error) {
    for (const item of snapshot.fxCrypto.filter((row) => row.kind === "crypto")) {
      item.source = "coingecko-error";
      item.error = error.message;
    }
  }

  if (includeFxCrypto) {
    for (const item of snapshot.fxCrypto.filter((row) => row.kind === "fx")) {
      try {
        const currency = item.symbol.split("/")[1];
        const csv = await fetchText(buildEcbDailyRateUrl(currency), { fetchImpl });
        Object.assign(item, normalizeEcbCsv(csv, item.symbol, now));
      } catch (error) {
        item.source = "ecb-error";
        item.error = error.message;
      }
    }
  }

  if (includeStocks) {
    if (apiKey) {
      snapshot.stocks = [];
      for (const stock of config.stocks) {
        try {
          const payload = await fetchJson(buildTwelveDataQuoteUrl(stock.symbol, apiKey, stock.exchange), { fetchImpl });
          snapshot.stocks.push(normalizeTwelveDataQuote(payload, stock.symbol, now, stock.name));
        } catch (error) {
          snapshot.stocks.push(pendingQuote(stock.symbol, now, {
            name: stock.name,
            source: error.message.startsWith("HTTP 404") ? "stub" : "twelve-data-error",
            error: error.message
          }));
        }
      }
    } else {
      for (const item of snapshot.stocks) {
        item.value = "—";
        item.source = "stub";
        item.stale = false;
      }
    }
  }

  if (includeMarketSummary) {
    if (apiKey) {
      snapshot.marketSummary = [];
      for (const index of config.marketSummary) {
        try {
          const payload = await fetchJson(buildTwelveDataQuoteUrl(index.symbol, apiKey, index.exchange), { fetchImpl });
          snapshot.marketSummary.push(normalizeTwelveDataQuote(payload, index.symbol, now, index.name));
        } catch (error) {
          snapshot.marketSummary.push(pendingQuote(index.symbol, now, {
            name: index.name,
            source: error.message.startsWith("HTTP 404") ? "stub" : "twelve-data-error",
            error: error.message
          }));
        }
      }
    } else {
      for (const item of snapshot.marketSummary) {
        item.value = "—";
        item.source = "stub";
        item.stale = false;
      }
    }
  }

  return snapshot;
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const config = await loadWidgetConfig();
  console.log(JSON.stringify(createEmptySnapshot(new Date(), config), null, 2));
}

export const modulePath = fileURLToPath(import.meta.url);
