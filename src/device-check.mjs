const host = process.env.DIVOOM_DEVICE_HOST ?? "192.168.0.74";
const port = process.env.DIVOOM_DEVICE_PORT ?? "9000";
const timeoutMs = Number(process.env.DIVOOM_TIMEOUT_MS ?? 10000);
const endpoint = `http://${host}:${port}/divoom_api`;

const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), timeoutMs);

try {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ Command: "Device/GetHardwareVersion" }),
    signal: controller.signal,
  });

  const payload = await response.json();
  if (!response.ok || payload.ReturnCode !== 0) {
    throw new Error(`Divoom API returned HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  console.log(JSON.stringify({
    reachable: true,
    endpoint,
    model: payload.Model,
    hardware: payload.Hardware,
    software: payload.Software,
    canvas: `${payload.CanvasWidth}x${payload.CanvasHeight}`,
    deviceId: payload.DeviceId,
  }, null, 2));
} finally {
  clearTimeout(timeout);
}
