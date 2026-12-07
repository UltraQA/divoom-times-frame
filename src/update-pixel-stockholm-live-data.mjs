import { fileURLToPath } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const clockId = Number(process.env.DIVOOM_LIVE_TIME_CLOCK_ID ?? "60004");
const imagePath = fileURLToPath(new URL("../themes/pixel-stockholm/assets/pixel-stockholm-live-data-v1.jpg", import.meta.url));
const backupDir = resolve(projectRoot, "data/editor-backups");
const backupPath = resolve(backupDir, `${new Date().toISOString().replaceAll(/[:.]/g, "-")}-clock-${clockId}-before-data-update.json`);

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("../node_modules/mcp-divoom-lan/dist/index.js", import.meta.url))],
  env: {
    ...process.env,
    DIVOOM_DEVICE_HOST: process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74",
    DIVOOM_DEVICE_PORT: process.env.DIVOOM_DEVICE_PORT ?? "9000",
    DIVOOM_DEVICE_MODEL: process.env.DIVOOM_DEVICE_MODEL ?? "timesframe",
    DIVOOM_TIMEOUT_MS: process.env.DIVOOM_TIMEOUT_MS ?? "10000"
  }
});

const client = new Client({ name: "divoom-api-update-pixel-stockholm-live-data", version: "0.1.0" });
const ensureOk = (result, step) => {
  if (result?.isError) throw new Error(`${step}: ${result.content?.find((item) => item.type === "text")?.text ?? "tool error"}`);
  return result;
};
const wait = (milliseconds) => new Promise((resolveWait) => setTimeout(resolveWait, milliseconds));

try {
  await client.connect(transport);
  const before = ensureOk(await client.callTool({ name: "watchface_get_local", arguments: { clockId } }), "read current screen");
  await mkdir(backupDir, { recursive: true });
  await writeFile(backupPath, JSON.stringify({ clockId, capturedAt: new Date().toISOString(), before }, null, 2));

  const patch = ensureOk(await client.callTool({
    name: "watchface_patch_local",
    arguments: {
      clockId,
      dialAssetsPath: imagePath,
      fileName: "pixel-stockholm-live-data-v1.jpg"
    }
  }), "update data background");
  const afterPatch = ensureOk(await client.callTool({ name: "watchface_get_local", arguments: { clockId } }), "read updated screen");

  ensureOk(await client.callTool({ name: "watchface_onoff_screen", arguments: { onOff: 0 } }), "turn screen off");
  await wait(2000);
  ensureOk(await client.callTool({ name: "watchface_onoff_screen", arguments: { onOff: 1 } }), "turn screen on");
  await wait(2000);
  const selection = ensureOk(await client.callTool({ name: "watchface_set_clock_select", arguments: { clockId } }), "select current screen");
  const after = ensureOk(await client.callTool({ name: "watchface_get_local", arguments: { clockId } }), "final readback");

  console.log(JSON.stringify({ ok: true, clockId, imagePath, backupPath, patch, afterPatch, selection, after }, null, 2));
} finally {
  await client.close();
}
