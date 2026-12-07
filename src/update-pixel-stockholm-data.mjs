import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const clockId = Number(process.env.DIVOOM_CLOCK_ID ?? "60003");
const imagePath = fileURLToPath(new URL("../themes/pixel-stockholm/assets/pixel-stockholm-fonts-v29.jpg", import.meta.url));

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

const client = new Client({ name: "divoom-api-update-pixel-stockholm-data", version: "0.1.0" });

try {
  await client.connect(transport);
  const before = await client.callTool({ name: "watchface_get_local", arguments: { clockId } });
  const replace = await client.callTool({
    name: "watchface_patch_local",
    arguments: {
      clockId,
      dialAssetsPath: imagePath,
      fileName: "pixel-stockholm-fonts-v29.jpg"
    }
  });
  const selection = await client.callTool({ name: "watchface_set_clock_select", arguments: { clockId } });
  const after = await client.callTool({ name: "watchface_get_local", arguments: { clockId } });

  console.log(JSON.stringify({ clockId, imagePath, before, replace, selection, after }, null, 2));
} finally {
  await client.close();
}
