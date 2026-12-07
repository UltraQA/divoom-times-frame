import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const imagePath = fileURLToPath(new URL("../themes/pixel-stockholm/assets/pixel-stockholm-live-time-bg-v3.jpg", import.meta.url));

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

const client = new Client({ name: "divoom-api-create-pixel-stockholm-live-time-test", version: "0.1.0" });

const baseItem = (item_id, disp, font, size, x, y, w, h, alig, color) => ({
  item_id,
  disp,
  font,
  size,
  x,
  y,
  w,
  h,
  alig,
  sep: 0,
  angle: 0,
  hier: 0,
  transp: 100,
  animation: 0,
  image_id: 0,
  image_addr: "",
  color_1: color,
  color_2: "#000000"
});

const itemList = [
  // Device font id 144 is Silkscreen-Regular, the closest available pixel font.
  baseItem("live_time_main", 4, 144, 96, 70, 135, 360, 120, 4, "#F5F7FA"),
  baseItem("live_week_main", 37, 144, 28, 42, 248, 68, 46, 4, "#F5F7FA"),
  baseItem("live_month_main", 194, 144, 28, 140, 248, 68, 46, 4, "#F5F7FA"),
  baseItem("live_day_main", 8, 144, 28, 220, 248, 42, 46, 4, "#F5F7FA"),
  baseItem("live_year_main", 7, 144, 28, 286, 248, 96, 46, 4, "#F5F7FA")
];

try {
  await client.connect(transport);
  const createResult = await client.callTool({
    name: "watchface_create_local_clock",
    arguments: {
      imagePath,
      metadata: {
        ClockName: "Pixel Stockholm Live Time Test",
        DialAssets: "image",
        ItemIdList: itemList.map((item) => item.item_id),
        ItemList: itemList
      }
    }
  });

  const text = createResult?.content?.find((item) => item.type === "text")?.text ?? "";
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* preserve raw tool result */ }
  const clockId = parsed?.ClockId ?? parsed?.clockId ?? parsed?.responseJson?.ClockId ?? null;
  const readBack = clockId
    ? await client.callTool({ name: "watchface_get_local", arguments: { clockId } })
    : null;

  console.log(JSON.stringify({
    createdClockId: clockId,
    selected: false,
    imagePath,
    itemList,
    createResult,
    readBack
  }, null, 2));
} finally {
  await client.close();
}
