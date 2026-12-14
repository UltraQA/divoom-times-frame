import { buildPublicMarketSnapshot } from "./widget-data.mjs";
import { preserveLastKnownValues, readPreviousSnapshot, snapshotPath, writeSnapshot } from "./snapshot-store.mjs";
const intervals = {
  weather: 1800,
  fxCrypto: 18000,
  stocks: 18000,
  marketSummary: 18000
};
const intervalMs = Math.min(...Object.values(intervals)) * 1000;
let running = false;

function lastUpdatedAt(rows) {
  const timestamps = (rows ?? []).map((row) => Date.parse(row.updatedAt ?? "")).filter(Number.isFinite);
  return timestamps.length ? Math.max(...timestamps) : 0;
}

function due(rows, seconds, now) {
  return !lastUpdatedAt(rows) || now - lastUpdatedAt(rows) >= seconds * 1000;
}

async function refresh() {
  if (running) {
    console.warn("Refresh skipped: previous data request is still running");
    return;
  }
  running = true;
  try {
    const previous = await readPreviousSnapshot();
    const now = Date.now();
    const snapshot = preserveLastKnownValues(await buildPublicMarketSnapshot({
      now: new Date(now),
      previousSnapshot: previous,
      includeWeather: due(previous?.weather ? [previous.weather] : [], intervals.weather, now),
      includeFxCrypto: due(previous?.fxCrypto, intervals.fxCrypto, now),
      includeStocks: due(previous?.stocks, intervals.stocks, now),
      includeMarketSummary: due(previous?.marketSummary, intervals.marketSummary, now)
    }), previous);
    await writeSnapshot(snapshot);
    console.log(`[${snapshot.generatedAt}] snapshot updated: ${snapshotPath}`);
  } catch (error) {
    console.error(`[scheduler] refresh failed: ${error.message}`);
  } finally {
    running = false;
  }
}

console.log(`Divoom data scheduler started. Fastest interval: ${intervalMs / 1000}s`);
await refresh();
setInterval(refresh, intervalMs);
