import { fileURLToPath } from "node:url";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const exportPath = resolve(process.argv[2]);
const exported = JSON.parse(await readFile(exportPath, "utf8"));
const clockId = Number(process.env.DIVOOM_LIVE_TIME_CLOCK_ID ?? "60004");
const backupDir = resolve(projectRoot, "data/editor-backups");
await mkdir(backupDir, { recursive: true });
const backupPath = resolve(backupDir, `${new Date().toISOString().replaceAll(/[:.]/g, "-")}-clock-${clockId}.json`);
const renderDir = resolve(projectRoot, "data/device-renders");
await mkdir(renderDir, { recursive: true });
const renderName = `pixel-stockholm-device-${Date.now()}.jpg`;
const imagePath = resolve(renderDir, renderName);
const renderScript = fileURLToPath(new URL("./render-editor-export.mjs", import.meta.url));
execFileSync(process.execPath, [renderScript, exportPath, imagePath], { cwd: projectRoot, env: process.env, stdio: "inherit" });

const slots = exported.slots ?? {};
const baseItem = (item_id, disp, font, size, x, y, w, h, color) => ({ item_id, disp, font, size, x, y, w, h, alig: 4, sep: 0, angle: 0, hier: 0, transp: 100, animation: 0, image_id: 0, image_addr: "", color_1: color, color_2: "#000000" });
const time = slots.time ?? { x: 40, y: 128, w: 360, h: 120, fontId: 144, fontSize: 100 };
const date = slots.date ?? { x: 42, y: 248, w: 340, h: 46, fontId: 98, fontSize: 35 };
const dateScale = Math.min(1, date.w / 340);
const itemList = [];
if (slots.time?.visible !== false) itemList.push(baseItem("live_time_main", 4, time.fontId ?? 144, time.fontSize ?? 96, time.x, time.y, time.w, time.h, "#F5F7FA"));
if (slots.date?.visible !== false) itemList.push(
  baseItem("live_week_main", 37, date.fontId ?? 144, date.fontSize ?? 28, date.x, date.y, Math.round(68 * dateScale), date.h, "#F5F7FA"),
  baseItem("live_month_main", 194, date.fontId ?? 144, date.fontSize ?? 28, date.x + Math.round(98 * dateScale), date.y, Math.round(68 * dateScale), date.h, "#F5F7FA"),
  baseItem("live_day_main", 8, date.fontId ?? 144, date.fontSize ?? 28, date.x + Math.round(178 * dateScale), date.y, Math.round(42 * dateScale), date.h, "#F5F7FA"),
  baseItem("live_year_main", 7, date.fontId ?? 144, date.fontSize ?? 28, date.x + Math.round(244 * dateScale), date.y, Math.round(96 * dateScale), date.h, "#F5F7FA")
);

const transport = new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL("../node_modules/mcp-divoom-lan/dist/index.js", import.meta.url))], env: { ...process.env, DIVOOM_DEVICE_HOST: process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74", DIVOOM_DEVICE_PORT: process.env.DIVOOM_DEVICE_PORT ?? "9000", DIVOOM_DEVICE_MODEL: process.env.DIVOOM_DEVICE_MODEL ?? "timesframe", DIVOOM_TIMEOUT_MS: process.env.DIVOOM_TIMEOUT_MS ?? "10000" } });
const client = new Client({ name: "divoom-api-editor-apply-pipeline", version: "0.1.0" });
const ensureOk = (result, step) => { if (result?.isError) throw new Error(`${step}: ${result.content?.find(x => x.type === "text")?.text ?? "tool error"}`); return result; };
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));

try {
  await client.connect(transport);
  const before = ensureOk(await client.callTool({ name: "watchface_get_local", arguments: { clockId } }), "read current screen");
  await writeFile(backupPath, JSON.stringify({ clockId, capturedAt: new Date().toISOString(), exportPath, before }, null, 2));
  const patch = ensureOk(await client.callTool({ name: "watchface_patch_local", arguments: { clockId, itemIdList: itemList.map(item => item.item_id), itemList, dialAssetsPath: imagePath, fileName: renderName } }), "patch screen");
  const afterPatch = ensureOk(await client.callTool({ name: "watchface_get_local", arguments: { clockId } }), "read patched screen");
  ensureOk(await client.callTool({ name: "watchface_onoff_screen", arguments: { onOff: 0 } }), "turn screen off");
  await wait(2000);
  ensureOk(await client.callTool({ name: "watchface_onoff_screen", arguments: { onOff: 1 } }), "turn screen on");
  await wait(2000);
  const selection = ensureOk(await client.callTool({ name: "watchface_set_clock_select", arguments: { clockId } }), "select screen");
  const after = ensureOk(await client.callTool({ name: "watchface_get_local", arguments: { clockId } }), "final read-back");
  console.log(JSON.stringify({ ok: true, clockId, backupPath, imagePath, renderName, itemList, patch, afterPatch, selection, after }, null, 2));
} finally { await client.close(); }
