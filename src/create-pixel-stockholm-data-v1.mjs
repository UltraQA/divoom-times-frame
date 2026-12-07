import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const imagePath = fileURLToPath(new URL("../themes/pixel-stockholm/assets/pixel-stockholm-data-v8.jpg", import.meta.url));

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

const client = new Client({ name: "divoom-api-create-pixel-stockholm-data-v1", version: "0.1.0" });

try {
  await client.connect(transport);
  const createResult = await client.callTool({
    name: "watchface_create_local_clock",
    arguments: {
      imagePath,
      metadata: {
        ClockName: "Pixel Stockholm Data v1",
        DialAssets: "image",
        ItemIdList: ["static_background_anchor"],
        ItemList: [{
          item_id: "static_background_anchor",
          disp: 4,
          font: 24,
          size: 1,
          x: 0,
          y: 0,
          w: 1,
          h: 1,
          alig: 3,
          sep: 0,
          angle: 0,
          hier: 0,
          transp: 0,
          animation: 0,
          image_id: 0,
          image_addr: "",
          color_1: "#000000",
          color_2: "#000000"
        }]
      }
    }
  });

  const text = createResult?.content?.find((item) => item.type === "text")?.text ?? "";
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* keep raw result */ }
  const clockId = parsed?.ClockId ?? parsed?.clockId ?? parsed?.responseJson?.ClockId;
  const readBack = clockId
    ? await client.callTool({ name: "watchface_get_local", arguments: { clockId } })
    : null;
  const selection = clockId
    ? await client.callTool({ name: "watchface_set_clock_select", arguments: { clockId } })
    : null;

  console.log(JSON.stringify({
    createdClockId: clockId ?? null,
    createResult,
    readBack,
    selection,
    selectionChanged: Boolean(clockId),
    imagePath
  }, null, 2));
} finally {
  await client.close();
}
