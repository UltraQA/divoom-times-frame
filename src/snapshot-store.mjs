import { access, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const snapshotPath = fileURLToPath(new URL("../data/latest.json", import.meta.url));

export async function readPreviousSnapshot() {
  try {
    await access(snapshotPath);
    return JSON.parse(await readFile(snapshotPath, "utf8"));
  } catch {
    return null;
  }
}

export function preserveLastKnownValues(snapshot, previous) {
  if (!previous) return snapshot;
  for (const collection of ["stocks", "fxCrypto", "marketSummary"]) {
    const previousRows = new Map((previous[collection] ?? []).map((row) => [row.symbol, row]));
    for (const row of snapshot[collection] ?? []) {
      const old = previousRows.get(row.symbol);
      if (!old || row.value !== null || old.value === null || old.value === undefined) continue;
      row.value = old.value;
      if (row.changePercent === null || row.changePercent === undefined) row.changePercent = old.changePercent ?? null;
      row.previousClose ??= old.previousClose ?? null;
      row.lastKnownUpdatedAt = old.updatedAt ?? previous.generatedAt ?? null;
    }
  }
  return snapshot;
}

export async function writeSnapshot(snapshot) {
  await mkdir(dirname(snapshotPath), { recursive: true });
  const temporaryPath = `${snapshotPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  await rename(temporaryPath, snapshotPath);
}
