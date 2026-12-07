import { fileURLToPath } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const clockId = Number(process.env.DIVOOM_LIVE_TIME_CLOCK_ID ?? "60004");
const backupDir = resolve(projectRoot, "data/editor-backups");
await mkdir(backupDir, { recursive: true });
const backupPath = resolve(backupDir, `${new Date().toISOString().replaceAll(/[:.]/g, "-")}-clock-${clockId}-manual.json`);
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("../node_modules/mcp-divoom-lan/dist/index.js", import.meta.url))],
  env: { ...process.env, DIVOOM_DEVICE_HOST: process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74", DIVOOM_DEVICE_PORT: process.env.DIVOOM_DEVICE_PORT ?? "9000", DIVOOM_DEVICE_MODEL: process.env.DIVOOM_DEVICE_MODEL ?? "timesframe", DIVOOM_TIMEOUT_MS: process.env.DIVOOM_TIMEOUT_MS ?? "10000" }
});
const client = new Client({ name: "divoom-editor-backup", version: "0.1.0" });
const result = await (async () => {
  try {
    await client.connect(transport);
    const current = await client.callTool({ name: "watchface_get_local", arguments: { clockId } });
    if (current?.isError) throw new Error(current.content?.find(item => item.type === "text")?.text ?? "Не удалось прочитать экран");
    await writeFile(backupPath, JSON.stringify({ clockId, capturedAt: new Date().toISOString(), current }, null, 2));
    return { ok: true, clockId, backupPath };
  } finally { await client.close(); }
})();
console.log(JSON.stringify(result, null, 2));
