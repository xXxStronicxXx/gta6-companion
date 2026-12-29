import test from "node:test";
import assert from "node:assert/strict";
import { validateGame, validateProfile } from "../src/core/validation.js";
import { readJson, readText, writeJson, writeText } from "../src/core/storage.js";

function installStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  globalThis.localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
  return values;
}

test("profile validation trims values and accepts valid limits", () => {
  const result = validateProfile({ name: "  Player One  ", bio: "  Hallo  " });
  assert.equal(result.valid, true);
  assert.deepEqual(result.value, { name: "Player One", bio: "Hallo" });
});

test("profile validation rejects empty names and oversized bios", () => {
  assert.equal(validateProfile({ name: "   " }).valid, false);
  assert.equal(validateProfile({ name: "Player", bio: "x".repeat(301) }).valid, false);
});

test("game validation accepts supported platforms and trims the name", () => {
  const result = validateGame({ name: "  Example Game ", platform: "xbox" });
  assert.equal(result.valid, true);
  assert.deepEqual(result.value, { name: "Example Game", platform: "xbox" });
});

test("game validation rejects unsupported platforms and empty names", () => {
  assert.equal(validateGame({ name: "Game", platform: "cloud" }).valid, false);
  assert.equal(validateGame({ name: " ", platform: "pc" }).valid, false);
});

test("storage adapter reads and writes JSON and text", () => {
  const values = installStorage();
  assert.equal(writeJson("profile", { name: "Player" }), true);
  assert.deepEqual(readJson("profile"), { name: "Player" });
  assert.equal(writeText("note", "hello"), true);
  assert.equal(readText("note"), "hello");
  assert.equal(values.get("note"), "hello");
});

test("storage adapter returns fallbacks for missing or malformed JSON", () => {
  installStorage({ broken: "{not-json" });
  assert.deepEqual(readJson("missing", []), []);
  assert.equal(readJson("broken", "fallback"), "fallback");
});

test("storage adapter reports unavailable storage instead of false success", () => {
  delete globalThis.localStorage;
  assert.equal(writeJson("profile", {}), false);
  assert.equal(writeText("note", "x"), false);
  assert.deepEqual(readJson("profile", null), null);
  assert.equal(readText("note", "fallback"), "fallback");
});

test("storage adapter catches quota and access errors", () => {
  globalThis.localStorage = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("quota"); },
  };
  assert.equal(writeJson("profile", {}), false);
  assert.equal(writeText("note", "x"), false);
  assert.deepEqual(readJson("profile", { safe: true }), { safe: true });
  assert.equal(readText("note", "safe"), "safe");
});
