import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

test("builds a self-contained Chrome extension from shared sources", async () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "chrome"]);
  const root = new URL("../build/chrome/", import.meta.url);
  const manifest = JSON.parse(await readFile(new URL("manifest.json", root), "utf8"));
  const original = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));

  assert.equal(manifest.version, original.version);
  assert.equal(manifest.background.service_worker, "background.js");
  assert.equal(manifest.browser_specific_settings, undefined);
  assert.equal(manifest.background.scripts, undefined);
  for (const path of [
    "background.js",
    "icon.png",
    "dist/picker.js",
    "dist/web-tree-sitter.wasm",
    "dist/tree-sitter-java_orchard.wasm",
  ]) {
    await access(new URL(path, root));
  }
});
