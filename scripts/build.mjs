import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const target = process.argv[2] ?? "firefox";
if (!["firefox", "chrome"].includes(target)) {
  throw new Error(`Unknown build target: ${target}`);
}

const root = new URL(target === "chrome" ? "../build/chrome/" : "../", import.meta.url);
const distDirectory = new URL("dist/", root);
await mkdir(distDirectory, { recursive: true });
await rm(new URL("formatter.js", distDirectory), { force: true });

await build({
  entryPoints: ["picker.js"],
  outfile: fileURLToPath(new URL("picker.js", distDirectory)),
  bundle: true,
  platform: "browser",
  format: "iife",
  target: ["firefox115"],
  define: {
    "import.meta.url": "globalThis.__CODE_FORMATTER_MODULE_URL__",
  },
  banner: {
    js: 'globalThis.__CODE_FORMATTER_MODULE_URL__ = (globalThis.browser ?? globalThis.chrome).runtime.getURL("dist/picker.js");',
  },
});

await Promise.all([
  copyFile(
    new URL("../node_modules/web-tree-sitter/web-tree-sitter.wasm", import.meta.url),
    new URL("web-tree-sitter.wasm", distDirectory),
  ),
  copyFile(
    new URL(
      "../node_modules/prettier-plugin-java/dist/tree-sitter-java_orchard.wasm",
      import.meta.url,
    ),
    new URL("tree-sitter-java_orchard.wasm", distDirectory),
  ),
]);

if (target === "chrome") {
  const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
  delete manifest.browser_specific_settings;
  manifest.background = { service_worker: "background.js" };
  manifest.action.default_icon = { 16: "icon.png", 32: "icon.png" };
  manifest.icons = { 48: "icon.png", 128: "icon.png" };
  await Promise.all([
    writeFile(new URL("manifest.json", root), `${JSON.stringify(manifest, null, 2)}\n`),
    copyFile(new URL("../background.js", import.meta.url), new URL("background.js", root)),
    copyFile(new URL("../icon.png", import.meta.url), new URL("icon.png", root)),
  ]);
}
