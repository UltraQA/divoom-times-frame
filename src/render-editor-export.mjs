import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const exportPath = resolve(process.argv[2] ?? "data/editor-exports/latest.json");
const outputPath = resolve(process.argv[3] ?? "data/editor-renders/modular-preview.jpg");
const exported = JSON.parse(await readFile(exportPath, "utf8"));
const backgroundPath = resolve(projectRoot, exported.background ?? "assets/divoom-time-frame/pixel/background-no-city.png");
const snapshotPath = resolve(projectRoot, "data/latest.json");
const modules = Object.values(exported.slots ?? {})
  .filter((slot) => ["image", "calendar"].includes(slot?.type))
  .map((slot) => ({
    type: slot.type,
    asset: slot.asset ? resolve(projectRoot, slot.asset) : null,
    imageFit: slot.imageFit ?? "contain",
    x: Number(slot.x),
    y: Number(slot.y),
    w: Number(slot.w),
    h: Number(slot.h)
  }));

await mkdir(dirname(outputPath), { recursive: true });
const planPath = `/private/tmp/divoom-module-plan-${process.pid}.json`;
await writeFile(planPath, JSON.stringify({ modules }, null, 2));

const swiftBinary = `/private/tmp/divoom-render-modular-${process.pid}`;
const swiftSource = resolve(projectRoot, "src/render-pixel-stockholm.swift");
const swiftEnv = {
  ...process.env,
  SWIFT_MODULECACHE_PATH: "/private/tmp/divoom-swift-module-cache",
  CLANG_MODULE_CACHE_PATH: "/private/tmp/divoom-swift-module-cache"
};

try {
  execFileSync("swiftc", [swiftSource, "-o", swiftBinary], { cwd: projectRoot, env: swiftEnv, stdio: "inherit" });
  execFileSync(swiftBinary, [backgroundPath, outputPath, snapshotPath, "no-clock", planPath], { cwd: projectRoot, env: swiftEnv, stdio: "inherit" });
  console.log(JSON.stringify({ ok: true, exportPath, outputPath, modules: modules.length }, null, 2));
} finally {
  await unlink(planPath).catch(() => {});
  await unlink(swiftBinary).catch(() => {});
}
