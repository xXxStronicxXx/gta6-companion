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
    const imports = [...source.matchAll(/(?:from\s*|import\s*)["'](\.[^"']+)["']/g)];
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

test("app version, service-worker cache and visible build label stay aligned", async () => {
  const appSource = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  const html = indexSource;
  const appVersion = appSource.match(/version:\s*"([0-9.]+)"/)?.[1];
  const cacheVersion = appShellSource.match(/gamer-place-shell-v([0-9.]+)/)?.[1];
  const visibleVersion = html.match(/GAMER PLACE <span>VERSION ([0-9.]+)<\/span>/)?.[1];
  assert.ok(appVersion, "app must declare a version");
  assert.equal(cacheVersion, appVersion, "service-worker cache version must match app version");
  assert.equal(visibleVersion, appVersion, "visible build label must match app version");
});

test("local backup exports and restores rank progress with validation", async () => {
  const appSource = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  const key = '"gamer-place-rank-state"';
  const occurrences = appSource.split(key).length - 1;
  assert.ok(occurrences >= 3, "rank state must be included in export, restore and validation");
  assert.match(appSource, /Der Rang- und XP-Stand im Backup ist ungültig/);
  const restoreBody = appSource.slice(appSource.indexOf("async function importLocalBackup"), appSource.indexOf("function readFeedback"));
  assert.match(restoreBody, /renderRank\(\)/, "restoring a backup must refresh the visible rank and XP display");
});


test("open modal dialogs keep keyboard focus inside the active dialog", async () => {
  const appSource = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  assert.match(appSource, /event\.key !== "Tab"/);
  assert.match(appSource, /\.modal-backdrop:not\(\[hidden\]\) \[role='dialog'\]/);
  assert.match(appSource, /event\.shiftKey/);
  assert.match(appSource, /last\.focus\(\)/);
  assert.match(appSource, /first\.focus\(\)/);
});


test("scan map ignores damaged pins and limits each image to 500 pins", async () => {
  const mapSource = await readFile(new URL("../src/core/scan-map.js", import.meta.url), "utf8");
  assert.match(mapSource, /Number\.isFinite\(pin\.x\)/);
  assert.match(mapSource, /Number\.isFinite\(pin\.y\)/);
  assert.match(mapSource, /\.slice\(0, 500\)/);
  assert.match(mapSource, /pins\.length >= 500/);
});
