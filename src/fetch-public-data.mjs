import { buildPublicMarketSnapshot } from "./widget-data.mjs";

try {
  const snapshot = await buildPublicMarketSnapshot();
  console.log(JSON.stringify(snapshot, null, 2));
} catch (error) {
  console.error(JSON.stringify({ error: error.message }, null, 2));
  process.exitCode = 1;
}
