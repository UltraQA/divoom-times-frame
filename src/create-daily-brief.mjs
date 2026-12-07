import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const draft = JSON.parse(await readFile(new URL("../widgets/daily-brief.create-local.payload.json", import.meta.url), "utf8"));
const imagePath = fileURLToPath(new URL("../assets/daily-brief-bg.jpg", import.meta.url));

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("../node_modules/mcp-divoom-lan/dist/index.js", import.meta.url))],
  env: {
    ...process.env,
    DIVOOM_DEVICE_HOST: process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74",
    DIVOOM_DEVICE_PORT: process.env.DIVOOM_DEVICE_PORT ?? "9000",
    DIVOOM_DEVICE_MODEL: process.env.DIVOOM_DEVICE_MODEL ?? "timesframe",
    DIVOOM_TIMEOUT_MS: process.env.DIVOOM_TIMEOUT_MS ?? "10000",
  },
});

const client = new Client({ name: "divoom-api-create-daily-brief", version: "0.1.0" });

try {
  await client.connect(transport);
  const createResult = await client.callTool({
    name: draft.mcpCall.tool,
    arguments: { ...draft.mcpCall.arguments, imagePath },
  });

  const createText = createResult?.content?.find((item) => item.type === "text")?.text ?? "";
  let created;
  try {
    created = JSON.parse(createText);
  } catch {
    created = null;
  }

  const clockId = created?.ClockId ?? created?.clockId ?? created?.responseJson?.ClockId;
  const readBack = clockId
    ? await client.callTool({ name: "watchface_get_local", arguments: { clockId } })
    : null;

  console.log(JSON.stringify({
    createdClockId: clockId ?? null,
    createResult,
    readBack,
    selectionChanged: false,
  }, null, 2));
} finally {
  await client.close();
}
