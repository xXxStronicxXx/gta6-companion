import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const appShellSource = await readFile(new URL("../sw.js", import.meta.url), "utf8");
const indexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");

function cachedPaths() {
  const match = appShellSource.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  assert.ok(match, "Service worker must declare its app shell");
  return [...match[1].matchAll(/"([^"]+)"/g)].map(item => item[1]);
}

test("all local JavaScript modules referenced by the app are in the offline app shell", async () => {
  const cached = new Set(cachedPaths());
  const entryFiles = ["./src/app.js", "./src/core/scan-map.js", "./src/core/scan-ocr.js"];
  for (const entry of entryFiles) {
    assert.ok(cached.has(entry), `${entry} must be cached`);
    const source = await readFile(new URL(`../${entry.slice(2)}`, import.meta.url), "utf8");
    const imports = [...source.matchAll(/(?:from\\s*|import\\s*)["'](\\.[^"']+)["']/g)];
    for (const imported of imports) {
      const resolved = new URL(imported[1], `https://app.example/v2/${entry.slice(2)}`);
      const relativePath = "./" + resolved.pathname.split("/v2/")[1];
      assert.ok(cached.has(relativePath), `${entry} imports ${relativePath}, which must be cached`);
    }
  }
});

test("index module entry points are present in the service-worker cache", () => {
  const cached = new Set(cachedPaths());
  const scripts = [...indexSource.matchAll(/<script[^>]+type=["']module["'][^>]+src=["']([^"']+)["']/g)];
  for (const script of scripts) assert.ok(cached.has(script[1]), `${script[1]} must be cached`);
});
