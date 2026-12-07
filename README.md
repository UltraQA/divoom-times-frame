# Divoom API

Local integration for a Divoom Times Frame over the LAN.

## Device

- Host: `192.168.0.74`
- Port: `9000`
- Model: `timesframe`
- Canvas: `800x1280`
- Read-only probe: `Device/GetHardwareVersion`

## Setup

```bash
npm install
cp .env.example .env
npm run device:check
```

The probe only reads device metadata. No display settings or content are changed.

## MCP server

The official `mcp-divoom-lan` package is pinned to `0.1.5`, the current npm `latest` version. `0.3.0` is not published on npm.

```bash
npm run mcp:start
```

The server communicates over stdio and reaches the device only on the configured LAN address. Keep the device off the public internet.
