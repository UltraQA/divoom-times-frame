import { access, mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const exportDirectory = resolve("data/editor-exports");
const exportArgument = process.argv[2];
const exportFile = exportArgument ?? (await readdir(exportDirectory)
  .then((files) => files.filter((file) => file.endsWith(".json")).sort().at(-1))
  .catch(() => null));
if (!exportFile) throw new Error("Не найден editor export. Сначала экспортируй JSON из портала или передай путь первым аргументом.");
const exportPath = resolve(exportFile.includes("/") ? exportFile : exportDirectory, exportFile);
const outputPath = resolve(process.argv[3] ?? "data/editor-renders/modular-preview.jpg");
const exported = JSON.parse(await readFile(exportPath, "utf8"));
const backgroundPath = resolve(projectRoot, exported.background ?? "assets/divoom-time-frame/pixel/background-no-city.png");
const snapshotPath = resolve(projectRoot, "data/latest.json");
const visibleSlots = Object.entries(exported.slots ?? {})
  .filter(([, slot]) => slot?.visible !== false)
  .map(([id]) => id);
const modules = Object.values(exported.slots ?? {})
  .filter((slot) => slot?.visible !== false && ["image", "calendar", "weather"].includes(slot?.type))
  .map((slot) => ({
    type: slot.type,
    variant: slot.variant,
    weatherStyle: slot.weatherStyle,
    asset: slot.asset ? resolve(projectRoot, slot.asset) : null,
    fontId: slot.fontId,
    fontSize: slot.fontSize,
    calendarLayout: slot.calendarLayout,
    imageFit: slot.imageFit ?? (/stockholm-(wide|compact)/.test(slot.asset ?? "") ? "cover" : "contain"),
    x: Number(slot.x),
    y: Number(slot.y),
    w: Number(slot.w),
    h: Number(slot.h)
  }))
  .map(async (module) => {
    if (!module.asset || module.asset.endsWith("-tight.png")) return module;
    const tightAsset = module.asset.replace(/\.png$/, "-tight.png");
    try { await access(tightAsset); return { ...module, asset: tightAsset }; } catch { return module; }
  });
const resolvedModules = await Promise.all(modules);

await mkdir(dirname(outputPath), { recursive: true });
const planPath = `/private/tmp/divoom-module-plan-${process.pid}.json`;
await writeFile(planPath, JSON.stringify({ modules: resolvedModules, visibleSlots }, null, 2));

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
  console.log(JSON.stringify({ ok: true, exportPath, outputPath, modules: resolvedModules.length }, null, 2));
} finally {
  await unlink(planPath).catch(() => {});
  await unlink(swiftBinary).catch(() => {});
}
