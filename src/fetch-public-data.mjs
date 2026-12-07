import { buildPublicMarketSnapshot } from "./widget-data.mjs";
import { preserveLastKnownValues, readPreviousSnapshot, snapshotPath, writeSnapshot } from "./snapshot-store.mjs";

try {
  const previous = await readPreviousSnapshot();
  const snapshot = preserveLastKnownValues(await buildPublicMarketSnapshot(), previous);
  await writeSnapshot(snapshot);
  console.log(JSON.stringify(snapshot, null, 2));
  console.error(`Snapshot saved to ${snapshotPath}`);
} catch (error) {
  console.error(JSON.stringify({ error: error.message }, null, 2));
  process.exitCode = 1;
}
