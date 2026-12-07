import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const exportPath = resolve(process.argv[2] ?? `${process.env.HOME}/Downloads/pixel-stockholm-editor-export.json`);
const exported = JSON.parse(await readFile(exportPath, "utf8"));
const slots = exported.slots ?? {};
const clockId = Number(process.env.DIVOOM_LIVE_TIME_CLOCK_ID ?? "60004");
const imagePath = resolve(projectRoot, exported.background ?? "themes/pixel-stockholm/assets/pixel-stockholm-live-time-bg-v3.jpg");

const baseItem = (item_id, disp, font, size, x, y, w, h, color) => ({
  item_id, disp, font, size, x, y, w, h, alig: 4, sep: 0, angle: 0,
  hier: 0, transp: 100, animation: 0, image_id: 0, image_addr: "",
  color_1: color, color_2: "#000000"
});

const time = slots.time ?? { x: 70, y: 135, w: 360, h: 120 };
const date = slots.date ?? { x: 42, y: 248, w: 340, h: 46 };
const dateScale = Math.min(1, date.w / 340);
const itemList = [
  baseItem("live_time_main", 4, 144, 96, time.x, time.y, time.w, time.h, "#F5F7FA"),
  baseItem("live_week_main", 37, 144, 28, date.x, date.y, Math.round(68 * dateScale), date.h, "#F5F7FA"),
  baseItem("live_month_main", 194, 144, 28, date.x + Math.round(98 * dateScale), date.y, Math.round(68 * dateScale), date.h, "#F5F7FA"),
  baseItem("live_day_main", 8, 144, 28, date.x + Math.round(178 * dateScale), date.y, Math.round(42 * dateScale), date.h, "#F5F7FA"),
  baseItem("live_year_main", 7, 144, 28, date.x + Math.round(244 * dateScale), date.y, Math.round(96 * dateScale), date.h, "#F5F7FA")
];

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("../node_modules/mcp-divoom-lan/dist/index.js", import.meta.url))],
  env: { ...process.env, DIVOOM_DEVICE_HOST: process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74", DIVOOM_DEVICE_PORT: process.env.DIVOOM_DEVICE_PORT ?? "9000", DIVOOM_DEVICE_MODEL: process.env.DIVOOM_DEVICE_MODEL ?? "timesframe", DIVOOM_TIMEOUT_MS: process.env.DIVOOM_TIMEOUT_MS ?? "10000" }
});
const client = new Client({ name: "divoom-api-apply-editor-export", version: "0.1.0" });

try {
  await client.connect(transport);
  const before = await client.callTool({ name: "watchface_get_local", arguments: { clockId } });
  const patch = await client.callTool({ name: "watchface_patch_local", arguments: {
    clockId, itemIdList: itemList.map((item) => item.item_id), itemList,
    dialAssetsPath: imagePath, fileName: "pixel-stockholm-live-time-bg-v3.jpg"
  }});
  const selection = await client.callTool({ name: "watchface_set_clock_select", arguments: { clockId } });
  const after = await client.callTool({ name: "watchface_get_local", arguments: { clockId } });
  console.log(JSON.stringify({ exportPath, clockId, imagePath, itemList, before, patch, selection, after }, null, 2));
} finally { await client.close(); }
