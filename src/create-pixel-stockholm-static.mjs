import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const payload = JSON.parse(await readFile(new URL("../widgets/pixel-stockholm-static.create-local.payload.json", import.meta.url), "utf8"));
const imagePath = fileURLToPath(new URL("../themes/pixel-stockholm/assets/pixel-stockholm-bg.jpg", import.meta.url));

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

const client = new Client({ name: "divoom-api-create-pixel-stockholm-static", version: "0.1.0" });

try {
  await client.connect(transport);
  const result = await client.callTool({
    name: payload.mcpCall.tool,
    arguments: {
      ...payload.mcpCall.arguments,
      imagePath,
      metadata: { ...payload.mcpCall.arguments.metadata }
    }
  });

  const text = result?.content?.find((item) => item.type === "text")?.text ?? "";
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* keep raw result */ }
  const clockId = parsed?.ClockId ?? parsed?.clockId ?? parsed?.responseJson?.ClockId;
  const readBack = clockId
    ? await client.callTool({ name: "watchface_get_local", arguments: { clockId } })
    : null;

  console.log(JSON.stringify({
    createdClockId: clockId ?? null,
    createResult: result,
    readBack,
    selectionChanged: false,
    imagePath
  }, null, 2));
} finally {
  await client.close();
}
