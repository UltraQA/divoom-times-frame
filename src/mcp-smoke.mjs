import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["node_modules/mcp-divoom-lan/dist/index.js"],
  env: {
    ...process.env,
    DIVOOM_DEVICE_HOST: process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74",
    DIVOOM_DEVICE_PORT: process.env.DIVOOM_DEVICE_PORT ?? "9000",
    DIVOOM_DEVICE_MODEL: process.env.DIVOOM_DEVICE_MODEL ?? "timesframe",
    DIVOOM_TIMEOUT_MS: process.env.DIVOOM_TIMEOUT_MS ?? "10000",
  },
});

const client = new Client({ name: "divoom-api-smoke-test", version: "0.1.0" });

try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  const watchface = await client.callTool({
    name: "watchface_get_local",
    arguments: { useCurrentDisplayClock: true },
  });
  const fonts = await client.callTool({
    name: "watchface_get_fonts_local",
    arguments: {},
  });

  console.log(JSON.stringify({
    connected: true,
    toolCount: tools.length,
    readOnlyTools: ["watchface_get_local", "watchface_get_fonts_local"],
    watchface,
    fonts,
  }, null, 2));
} finally {
  await client.close();
}
