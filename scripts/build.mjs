import { copyFile, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const distDirectory = new URL("../dist/", import.meta.url);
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
    js: 'globalThis.__CODE_FORMATTER_MODULE_URL__ = browser.runtime.getURL("dist/picker.js");',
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
