import test from "node:test";
import assert from "node:assert/strict";
import { validateGame, validateProfile } from "../src/core/validation.js";
import { readJson, readText, writeJson, writeText } from "../src/core/storage.js";
import { addGame, isDuplicateGame, removeGameById, searchGames, updateGameById, addObjective, toggleObjective, getObjectiveProgress, addAchievement, toggleAchievement, getAchievementProgress, removeAchievementById, sortGames } from "../src/core/library.js";
import { buildProfile } from "../src/core/profile.js";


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
  assert.deepEqual(result.value, { name: "Player One", bio: "Hallo", avatarStyle: "initials", avatarData: "", background: "graphite" });
});

test("profile validation accepts only supported avatar presets", () => {
  assert.equal(validateProfile({ name: "Player", avatarStyle: "crown" }).value.avatarStyle, "crown");
  assert.equal(validateProfile({ name: "Player", avatarStyle: "custom-script" }).value.avatarStyle, "initials");
  assert.equal(validateProfile({ name: "Player", background: "unknown" }).value.background, "graphite");
  assert.equal(validateProfile({ name: "Player", avatarData: "javascript:alert(1)" }).valid, false);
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

test("library detects duplicates by normalized name and platform", () => {
  const games = [{ id: "1", name: "Halo Infinite", platform: "xbox" }];
  assert.equal(isDuplicateGame(games, { name: " halo infinite ", platform: "xbox" }), true);
  assert.equal(isDuplicateGame(games, { name: "Halo Infinite", platform: "pc" }), false);
});

test("library adds games without mutating the original array", () => {
  const games = [{ id: "1", name: "Existing", platform: "pc" }];
  const result = addGame(games, { id: "2", name: "New", platform: "xbox" });
  assert.equal(result.added, true);
  assert.equal(result.games.length, 2);
  assert.equal(games.length, 1);
  assert.equal(addGame(games, { id: "3", name: " existing ", platform: "pc" }).reason, "duplicate");
});

test("library removes only the requested game", () => {
  const games = [{ id: "1" }, { id: "2" }];
  assert.deepEqual(removeGameById(games, "1"), [{ id: "2" }]);
  assert.equal(games.length, 2);
});

test("library updates a game while preserving its identity", () => {
  const games = [{ id: "1", name: "Game", platform: "xbox", notes: "" }];
  const updated = updateGameById(games, "1", { notes: "Done", id: "changed" });
  assert.deepEqual(updated[0], { id: "1", name: "Game", platform: "xbox", notes: "Done" });
  assert.equal(games[0].notes, "");
});


test("profile model creates a normalized profile with an explicit timestamp", () => {
  const result = buildProfile({ name: "  Player Two ", bio: "  Ready  " }, "2026-12-30T12:00:00.000Z");
  assert.equal(result.valid, true);
  assert.deepEqual(result.value, { name: "Player Two", bio: "Ready", avatarStyle: "initials", avatarData: "", background: "graphite", updatedAt: "2026-12-30T12:00:00.000Z" });
});

test("profile model rejects invalid data without producing a saved profile", () => {
  const result = buildProfile({ name: " ", bio: "" }, "2026-12-30T12:00:00.000Z");
  assert.equal(result.valid, false);
  assert.equal("value" in result, false);
});

test("profile model accepts maximum supported name and bio lengths", () => {
  const result = buildProfile({ name: "N".repeat(40), bio: "B".repeat(300) });
  assert.equal(result.valid, true);
  assert.equal(result.value.name.length, 40);
  assert.equal(result.value.bio.length, 300);
  assert.equal(result.value.avatarStyle, "initials");
  assert.equal(result.value.background, "graphite");
});


test("library search matches game name, platform, progress, and notes", () => {
  const games = [
    { id: "1", name: "Halo Infinite", platform: "xbox", progress: "In Bearbeitung", notes: "Campaign" },
    { id: "2", name: "Stardew Valley", platform: "pc", progress: "Abgeschlossen", notes: "Farm" }
  ];
  assert.deepEqual(searchGames(games, "HALO").map(game => game.id), ["1"]);
  assert.deepEqual(searchGames(games, "xbox").map(game => game.id), ["1"]);
  assert.deepEqual(searchGames(games, "abgeschlossen").map(game => game.id), ["2"]);
  assert.deepEqual(searchGames(games, "farm").map(game => game.id), ["2"]);
});

test("library search returns all games for an empty query and handles invalid input", () => {
  const games = [{ id: "1", name: "Halo" }];
  assert.deepEqual(searchGames(games, "   "), games);
  assert.notEqual(searchGames(games, ""), games);
  assert.deepEqual(searchGames(null, "halo"), []);
  assert.deepEqual(searchGames(games, "missing"), []);
});

test("game objectives add normalized unique goals", () => {
  const first = addObjective([], "  Finish campaign  ", "o1");
  assert.equal(first.added, true);
  assert.equal(first.objectives[0].text, "Finish campaign");
  assert.equal(addObjective(first.objectives, "finish CAMPAIGN", "o2").reason, "duplicate");
  assert.equal(addObjective(first.objectives, "   ").reason, "invalid");
});

test("game objectives toggle completion without mutating source", () => {
  const items = [{ id: "o1", text: "Collect items", done: false }];
  const updated = toggleObjective(items, "o1", true);
  assert.equal(updated[0].done, true);
  assert.equal(items[0].done, false);
});

test("game objective progress counts completed goals", () => {
  assert.deepEqual(getObjectiveProgress([{ done: true }, { done: false }, { done: true }]), { total: 3, completed: 2, percent: 67 });
  assert.deepEqual(getObjectiveProgress([]), { total: 0, completed: 0, percent: 0 });
});

test("manual achievements validate, add and reject duplicates", () => {
  const first = addAchievement([], "First Win", 25, "a1");
  assert.equal(first.added, true);
  assert.deepEqual(first.achievements[0], { id: "a1", name: "First Win", gamerscore: 25, unlocked: false, createdAt: first.achievements[0].createdAt });
  assert.equal(addAchievement(first.achievements, "first win", 10).reason, "duplicate");
  assert.equal(addAchievement(first.achievements, "", 10).reason, "invalid");
  assert.equal(addAchievement(first.achievements, "Bad score", 1001).reason, "invalid");
  assert.equal(addAchievement(first.achievements, "Fraction", 2.5).reason, "invalid");
});

test("manual achievement toggling preserves source and calculates Gamerscore", () => {
  const items = [{ id: "a1", name: "Win", gamerscore: 20, unlocked: false }, { id: "a2", name: "Explore", gamerscore: 10, unlocked: true }];
  const updated = toggleAchievement(items, "a1", true);
  assert.equal(updated[0].unlocked, true);
  assert.equal(items[0].unlocked, false);
  assert.deepEqual(getAchievementProgress(updated), { total: 2, unlocked: 2, gamerscore: 30, unlockedGamerscore: 30, percent: 100 });
  assert.deepEqual(getAchievementProgress([]), { total: 0, unlocked: 0, gamerscore: 0, unlockedGamerscore: 0, percent: 0 });
});


test("manual achievement removal deletes only the selected entry", () => {
  const items = [{ id: "a1", name: "Win" }, { id: "a2", name: "Explore" }];
  const remaining = removeAchievementById(items, "a1");
  assert.deepEqual(remaining, [{ id: "a2", name: "Explore" }]);
  assert.equal(items.length, 2);
  assert.deepEqual(removeAchievementById(null, "a1"), []);
});


import { addHistoryEvent, createHistoryEvent, filterHistoryEvents } from "../src/core/history.js";

test("gaming history validates events and normalizes timestamps", () => {
  const result = createHistoryEvent({
    title: "  Erfolg freigeschaltet  ",
    type: "achievement-unlocked",
    source: "manual",
    occurredAt: "2026-12-30T10:00:00+01:00",
    gameId: "game-1"
  }, "h1");
  assert.equal(result.valid, true);
  assert.equal(result.value.title, "Erfolg freigeschaltet");
  assert.equal(result.value.occurredAt, "2026-12-30T09:00:00.000Z");
  assert.equal(result.value.gameId, "game-1");
});

test("gaming history rejects invalid event type, source, title and date", () => {
  assert.equal(createHistoryEvent({ title: "x", type: "unknown" }).valid, false);
  assert.equal(createHistoryEvent({ title: "x", type: "note", source: "cloud" }).valid, false);
  assert.equal(createHistoryEvent({ title: " ", type: "note" }).valid, false);
  assert.equal(createHistoryEvent({ title: "x", type: "note", occurredAt: "not-a-date" }).valid, false);
});

test("gaming history adds newest first and prevents duplicate keys", () => {
  const first = addHistoryEvent([], {
    title: "Erfolg freigeschaltet", type: "achievement-unlocked",
    source: "manual", occurredAt: "2026-12-29T10:00:00Z", dedupeKey: "game-1:achievement-1"
  }, "h1");
  const second = addHistoryEvent(first.events, {
    title: "Spiel hinzugefügt", type: "game-added",
    source: "manual", occurredAt: "2026-12-30T10:00:00Z"
  }, "h2");
  assert.equal(second.events[0].id, "h2");
  const duplicate = addHistoryEvent(second.events, {
    title: "Erfolg erneut erkannt", type: "achievement-unlocked",
    source: "screenshot", dedupeKey: "game-1:achievement-1"
  }, "h3");
  assert.equal(duplicate.added, false);
  assert.equal(duplicate.reason, "duplicate");
  assert.equal(second.events.length, 2);
});

test("gaming history filters by type, game, source and text", () => {
  const events = [
    { id: "1", type: "achievement-unlocked", gameId: "g1", source: "manual", title: "First Win", details: "Campaign", occurredAt: "2026-12-30T10:00:00.000Z" },
    { id: "2", type: "collectible-found", gameId: "g1", source: "screenshot", title: "Hidden package", details: "North area", occurredAt: "2026-12-30T11:00:00.000Z" },
    { id: "3", type: "note", gameId: "g2", source: "manual", title: "Remember", details: "", occurredAt: "2026-12-30T12:00:00.000Z" }
  ];
  assert.deepEqual(filterHistoryEvents(events, { type: "collectible-found" }).map(e => e.id), ["2"]);
  assert.deepEqual(filterHistoryEvents(events, { gameId: "g1", source: "manual" }).map(e => e.id), ["1"]);
  assert.deepEqual(filterHistoryEvents(events, { query: "north" }).map(e => e.id), ["2"]);
  assert.equal(filterHistoryEvents(events, { gameId: "missing" }).length, 0);
});


import { createRankState, getRankProgress, awardRankXp, prestigeRank } from "../src/core/ranks.js";

test("rank progression starts at level one and calculates XP to next level", () => {
  assert.deepEqual(getRankProgress({}), { xp: 0, totalXp: 0, prestige: 0, awardedKeys: [], level: 1, currentLevelXp: 0, xpToNextLevel: 1000, progress: 0, maxLevel: 70, maxPrestige: 10, canPrestige: false, isPrestigeComplete: false, title: "Rekrut" });
  const progress = getRankProgress({ xp: 2450, totalXp: 2450 });
  assert.equal(progress.level, 3);
  assert.equal(progress.currentLevelXp, 450);
  assert.equal(progress.xpToNextLevel, 550);
  assert.equal(progress.progress, 45);
});

test("rank XP awards are validated and deduplicated by event key", () => {
  const first = awardRankXp(createRankState(), 100, "achievement:g1:a1");
  assert.equal(first.awarded, true);
  assert.equal(first.state.xp, 100);
  const duplicate = awardRankXp(first.state, 100, "achievement:g1:a1");
  assert.equal(duplicate.awarded, false);
  assert.equal(duplicate.reason, "duplicate");
  assert.equal(awardRankXp(first.state, -10, "bad").awarded, false);
});

test("rank caps at level 70 and prestige resets current XP but preserves lifetime XP", () => {
  const atMax = getRankProgress({ xp: 69000, totalXp: 69000 });
  assert.equal(atMax.level, 70);
  assert.equal(atMax.canPrestige, true);
  const result = prestigeRank(atMax);
  assert.equal(result.changed, true);
  assert.equal(result.state.prestige, 1);
  assert.equal(result.state.xp, 0);
  assert.equal(result.state.totalXp, 69000);
  assert.equal(prestigeRank({ xp: 1000 }).changed, false);
  assert.equal(prestigeRank({ xp: 69000, prestige: 10 }).reason, "prestige-limit");
});

test("rank title changes at the intended ten-level bands", () => {
  const cases = [
    [1, "Rekrut"], [9, "Rekrut"], [10, "Veteran"], [19, "Veteran"],
    [20, "Leutnant"], [29, "Leutnant"], [30, "Hauptmann"], [39, "Hauptmann"],
    [40, "Major"], [49, "Major"], [50, "Oberst"], [59, "Oberst"],
    [60, "Kommandant"], [70, "Kommandant"]
  ];
  for (const [level, title] of cases) {
    assert.equal(getRankProgress({ xp: (level - 1) * 1000 }).title, title);
  }
});

test("rank progression marks the final level and final prestige correctly", () => {
  const finalLevel = getRankProgress({ xp: 69000, totalXp: 69000, prestige: 9 });
  assert.equal(finalLevel.level, 70);
  assert.equal(finalLevel.progress, 100);
  assert.equal(finalLevel.canPrestige, true);
  const finalPrestige = getRankProgress({ xp: 69000, totalXp: 690000, prestige: 10 });
  assert.equal(finalPrestige.canPrestige, false);
  assert.equal(finalPrestige.isPrestigeComplete, true);
  assert.equal(prestigeRank(finalPrestige).reason, "prestige-limit");
});

import { GAME_CATALOG, searchCatalog, findCatalogGame } from "../src/core/catalog.js";

test("game catalog searches known titles without changing the catalog", () => {
  assert.ok(GAME_CATALOG.length >= 10);
  assert.equal(searchCatalog("grand theft").some(game => game.name === "Grand Theft Auto V"), true);
  assert.equal(searchCatalog("not a real title").length, 0);
  assert.equal(searchCatalog("").length, 0);
});

test("game catalog lookup is case-insensitive and returns supported platform metadata", () => {
  const game = findCatalogGame("  MINECRAFT ");
  assert.deepEqual(game.platforms, ["xbox", "playstation", "pc", "nintendo"]);
  assert.equal(findCatalogGame("unknown game"), null);
});

import { createScanBatch, addScanFiles, setScanDetection, getScanBatchSummary, removeScanItem, clearScanBatch, normalizeScanBatch } from "../src/core/smart-sync.js";

test("Smart Sync batch intake validates files and rejects duplicates", () => {
  const file = (name, type, size, lastModified = 1) => ({ name, type, size, lastModified });
  const first = file("progress.png", "image/png", 1200);
  const result = addScanFiles(createScanBatch("batch-1"), [first, first, file("bad.exe", "application/octet-stream", 20), file("huge.mp4", "video/mp4", 30 * 1024 * 1024)]);
  assert.equal(result.added, 1);
  assert.deepEqual(result.rejected.map(item => item.reason), ["duplicate", "type", "size"]);
  assert.deepEqual(getScanBatchSummary(result.batch), { total: 1, pending: 1, review: 0, confirmed: 0 });
});

test("Smart Sync stores detections for review but never auto-confirms them", () => {
  const result = addScanFiles(createScanBatch("batch-2"), [{ name: "clip.mp4", type: "video/mp4", size: 900, lastModified: 2 }]);
  const itemId = result.batch.items[0].id;
  const reviewed = setScanDetection(result.batch, itemId, { gameName: "Example", summary: "Possible progress", confidence: 1.4 });
  assert.equal(reviewed.items[0].status, "review");
  assert.equal(reviewed.items[0].detected.confidence, 1);
  assert.equal(getScanBatchSummary(reviewed).confirmed, 0);
  assert.equal(setScanDetection(reviewed, "missing", {}).items[0].status, "review");
});


test("Smart Sync removes one queued item and clears a batch", () => {
  const added = addScanFiles(createScanBatch("batch-3"), [
    { name: "one.png", type: "image/png", size: 100, lastModified: 1 },
    { name: "two.png", type: "image/png", size: 200, lastModified: 2 }
  ]);
  const remaining = removeScanItem(added.batch, added.batch.items[0].id);
  assert.deepEqual(remaining.items.map(item => item.name), ["two.png"]);
  assert.equal(added.batch.items.length, 2);
  assert.equal(clearScanBatch(remaining).items.length, 0);
  assert.equal(clearScanBatch(null).items.length, 0);
});


test("Smart Sync restores only safe metadata and drops invalid entries", () => {
  const restored = normalizeScanBatch({ id: "restore-1", createdAt: "2026-12-30T00:00:00Z", items: [
    { id: "ok", name: "screen.png", fingerprint: "screen.png:100:image/png:1", type: "image/png", size: 100, status: "pending" },
    { id: "bad", name: "evil.exe", fingerprint: "bad", type: "application/octet-stream", size: 100, status: "pending" }
  ] });
  assert.equal(restored.items.length, 1);
  assert.equal(restored.items[0].name, "screen.png");
  assert.equal(normalizeScanBatch({}).items.length, 0);
});


test("Smart Sync assigns unique IDs after removing an item", () => {
  const first = addScanFiles(createScanBatch("batch-unique"), [
    { name: "one.png", type: "image/png", size: 100, lastModified: 1 },
    { name: "two.png", type: "image/png", size: 200, lastModified: 2 },
    { name: "three.png", type: "image/png", size: 300, lastModified: 3 }
  ]).batch;
  const reduced = removeScanItem(first, "scan-item-1");
  const added = addScanFiles(reduced, [{ name: "four.png", type: "image/png", size: 400, lastModified: 4 }]).batch;
  assert.equal(new Set(added.items.map(item => item.id)).size, 3);
  assert.deepEqual(added.items.map(item => item.id), ["scan-item-2", "scan-item-3", "scan-item-4"]);
});

import { validateAuthInput, getAuthErrorMessage } from "../src/core/auth.js";

test("authentication input normalizes email and validates password confirmation", () => {
  assert.deepEqual(validateAuthInput({ email: "  PLAYER@Example.com  ", password: "securepass", confirmPassword: "securepass" }), {
    valid: true, email: "player@example.com"
  });
  assert.equal(validateAuthInput({ email: "not-an-email", password: "securepass" }).valid, false);
  assert.equal(validateAuthInput({ email: "player@example.com", password: "short" }).valid, false);
  assert.equal(validateAuthInput({ email: "player@example.com", password: "securepass", confirmPassword: "different" }).valid, false);
  assert.equal(validateAuthInput({ email: "player@example.com", password: "securepass", confirmPassword: "" }).valid, false);
});

test("authentication errors are translated without exposing raw server details", () => {
  assert.equal(getAuthErrorMessage({ code: "invalid_credentials" }), "E-Mail-Adresse oder Passwort ist nicht korrekt.");
  assert.equal(getAuthErrorMessage({ code: "email_not_confirmed" }), "Bitte bestätige zuerst deine E-Mail-Adresse. Wir können dir die Bestätigung erneut senden.");
  assert.equal(getAuthErrorMessage({ message: "internal database detail" }), "Die Anfrage konnte nicht abgeschlossen werden. Bitte versuche es später erneut.");
});


import { buildCloudSyncPreview } from "../src/core/cloud-mapping.js";

test("cloud mapping preview preserves local IDs and maps objectives without uploading", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const cloudGameId = "22222222-2222-4222-8222-222222222222";
  const result = buildCloudSyncPreview({
    userId,
    profile: { name: "Player", bio: "Hallo", avatarStyle: "crown", background: "graphite", avatarData: "data:image/png;base64,abc" },
    rank: { xp: 125, totalXp: 125, prestige: 0 },
    games: [{ id: "local-game-1", name: "Example", platform: "xbox", objectives: [{ id: "obj-1", text: "Finish", done: true }], achievements: [{ id: "ach-1", name: "Win", unlocked: false }] }],
    history: [{ id: "h1", title: "Ziel erledigt", type: "objective-completed", source: "manual", occurredAt: "2026-12-30T10:00:00Z", gameId: "local-game-1" }],
    gameIdMap: { "local-game-1": cloudGameId }
  });
  assert.equal(result.valid, true);
  assert.equal(result.preview.user_games[0].id, cloudGameId);
  assert.equal(result.preview.user_games[0].game_data.localId, "local-game-1");
  assert.deepEqual(result.preview.game_progress.map(row => [row.item_type, row.item_key, row.state]), [
    ["objective", "obj-1", "completed"], ["achievement", "ach-1", "unknown"]
  ]);
  assert.equal(result.preview.game_history[0].user_game_id, cloudGameId);
  assert.equal(result.preview.player_profiles[0].profile_data.rank.xp, 125);
  assert.equal(result.preview.player_profiles[0].profile_data.avatarData, undefined);
  assert.ok(result.warnings.some(warning => warning.includes("Profilbild")));
  assert.deepEqual(result.preview.xp_ledger, []);
});

test("cloud mapping preview refuses missing user or stable game UUIDs", () => {
  const result = buildCloudSyncPreview({
    profile: {}, games: [{ id: "local-1", name: "Example", platform: "pc" }],
    history: [], gameIdMap: {}
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes("Benutzer-ID")));
  assert.ok(result.errors.some(error => error.includes("stabile Cloud-UUID")));
  assert.equal("preview" in result, false);
});


test("cloud mapping preview omits a missing profile and rejects invalid game rows", () => {
  const userId = "11111111-1111-4111-8111-111111111111";
  const cloudGameId = "22222222-2222-4222-8222-222222222222";
  const result = buildCloudSyncPreview({
    userId, games: [{ id: "local-1", name: " ", platform: "xbox" }],
    history: [], gameIdMap: { "local-1": cloudGameId }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes("gültigen Namen")));
  assert.equal("preview" in result, false);
});

test("cloud mapping preview does not emit a profile row when no profile exists", () => {
  const result = buildCloudSyncPreview({
    userId: "11111111-1111-4111-8111-111111111111",
    games: [], history: []
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.preview.player_profiles, []);
});


import { buildStableGameIdMap } from "../src/core/cloud-game-ids.js";

test("cloud game ID mapping preserves existing UUIDs and adds stable IDs for new games", () => {
  const games = [{ id: "local-1" }, { id: "local-2" }];
  const ids = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"];
  const first = buildStableGameIdMap(games, {}, () => ids.shift());
  assert.equal(first.valid, true);
  assert.equal(first.added, 2);
  assert.equal(first.map["local-1"], "11111111-1111-4111-8111-111111111111");
  assert.equal(first.map["local-2"], "22222222-2222-4222-8222-222222222222");
  const second = buildStableGameIdMap([...games, { id: "local-3" }], first.map, () => "33333333-3333-4333-8333-333333333333");
  assert.equal(second.valid, true);
  assert.equal(second.added, 1);
  assert.equal(second.map["local-1"], first.map["local-1"]);
  assert.equal(second.map["local-2"], first.map["local-2"]);
  assert.equal(second.map["local-3"], "33333333-3333-4333-8333-333333333333");
});

test("cloud game ID mapping rejects invalid or duplicate stored UUIDs", () => {
  const duplicate = "11111111-1111-4111-8111-111111111111";
  const result = buildStableGameIdMap([{ id: "local-1" }], { old: duplicate, other: duplicate }, () => "22222222-2222-4222-8222-222222222222");
  assert.equal(result.valid, false);
  assert.match(result.errors[0], /ungültig|doppelte/);
});

test("cloud game ID mapping rejects missing local IDs and invalid UUID generation", () => {
  assert.equal(buildStableGameIdMap([{ name: "No ID" }], {}, () => "bad").valid, false);
  assert.equal(buildStableGameIdMap([{ id: "local-1" }], {}, () => "bad").valid, false);
});


import { prepareAndStoreCloudGameIds, CLOUD_GAME_ID_MAP_KEY } from "../src/core/cloud-game-id-storage.js";

test("cloud game ID storage creates and persists stable IDs only when explicitly called", () => {
  const values = installStorage();
  const ids = [
    "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
  ];
  let index = 0;
  const first = prepareAndStoreCloudGameIds([{ id: "local-1" }, { id: "local-2" }], globalThis.localStorage, () => ids[index++]);
  assert.equal(first.valid, true);
  assert.equal(first.stored, true);
  assert.equal(first.added, 2);
  assert.deepEqual(JSON.parse(values.get(CLOUD_GAME_ID_MAP_KEY)), first.map);

  const second = prepareAndStoreCloudGameIds([{ id: "local-1" }, { id: "local-2" }], globalThis.localStorage, () => {
    throw new Error("must not create another ID");
  });
  assert.equal(second.valid, true);
  assert.equal(second.stored, false);
  assert.deepEqual(second.map, first.map);
});

test("cloud game ID storage refuses damaged mappings without overwriting them", () => {
  const values = installStorage({ [CLOUD_GAME_ID_MAP_KEY]: "{broken" });
  const result = prepareAndStoreCloudGameIds([{ id: "local-1" }], globalThis.localStorage);
  assert.equal(result.valid, false);
  assert.equal(values.get(CLOUD_GAME_ID_MAP_KEY), "{broken");
});

test("cloud game ID storage does not write when UUID creation fails", () => {
  const values = installStorage();
  const result = prepareAndStoreCloudGameIds([{ id: "local-1" }], globalThis.localStorage, () => "invalid");
  assert.equal(result.valid, false);
  assert.equal(values.has(CLOUD_GAME_ID_MAP_KEY), false);
});


import { prepareLocalCloudPreview } from "../src/core/cloud-preview.js";

test("local cloud preview prepares stable IDs and returns rows without uploading", () => {
  const values = installStorage();
  const result = prepareLocalCloudPreview({
    userId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    profile: { name: "Player" },
    games: [{ id: "local-game", name: "Example Game", platform: "xbox", objectives: [{ id: "goal-1", done: true }] }],
    history: [{ title: "Game added", type: "game-added", source: "manual", occurredAt: "2026-12-30T10:00:00Z", gameId: "local-game" }]
  }, globalThis.localStorage, () => "dddddddd-dddd-4ddd-8ddd-dddddddddddd");

  assert.equal(result.valid, true);
  assert.equal(result.mapping.added, 1);
  assert.equal(result.preview.user_games[0].id, "dddddddd-dddd-4ddd-8ddd-dddddddddddd");
  assert.equal(result.preview.game_progress[0].item_key, "goal-1");
  assert.equal(result.preview.game_history[0].user_game_id, "dddddddd-dddd-4ddd-8ddd-dddddddddddd");
  assert.ok(values.has(CLOUD_GAME_ID_MAP_KEY));
  assert.deepEqual(result.preview.xp_ledger, []);
  assert.deepEqual(result.preview.coin_ledger, []);
});

test("local cloud preview refuses invalid account IDs before creating stable mappings", () => {
  const values = installStorage();
  const result = prepareLocalCloudPreview({
    userId: "not-a-uuid",
    games: [{ id: "local-game", name: "Example Game", platform: "xbox" }]
  }, globalThis.localStorage, () => "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee");

  assert.equal(result.valid, false);
  assert.equal(values.has(CLOUD_GAME_ID_MAP_KEY), false);
  assert.match(result.errors.join(" "), /Benutzer-ID/);
});


test("rank XP awards refuse safe-integer overflow without changing state", () => {
  const state = { xp: Number.MAX_SAFE_INTEGER - 5, totalXp: Number.MAX_SAFE_INTEGER - 5, prestige: 0, awardedKeys: [] };
  const result = awardRankXp(state, 10, "overflow:event");
  assert.equal(result.awarded, false);
  assert.equal(result.reason, "limit");
  assert.deepEqual(result.state, state);
});


test("objectives and achievements receive unique IDs when timestamps collide", () => {
  const objectiveFirst = addObjective([], "First", "same-id");
  const objectiveSecond = addObjective(objectiveFirst.objectives, "Second", "same-id");
  assert.deepEqual(objectiveSecond.objectives.map(item => item.id), ["same-id", "same-id-2"]);
  const achievementFirst = addAchievement([], "First", 10, "same-id");
  const achievementSecond = addAchievement(achievementFirst.achievements, "Second", 20, "same-id");
  assert.deepEqual(achievementSecond.achievements.map(item => item.id), ["same-id", "same-id-2"]);
});


test("gaming history filters out malformed backup entries before rendering", () => {
  const events = [
    null,
    { title: "Missing date", type: "note", source: "manual" },
    { title: "Bad type", type: "other", source: "manual", occurredAt: "2026-12-30T10:00:00Z" },
    { title: "Valid note", type: "note", source: "manual", occurredAt: "2026-12-30T10:00:00Z" }
  ];
  assert.deepEqual(filterHistoryEvents(events).map(event => event.title), ["Valid note"]);
});


test("game library sorting supports newest, alphabetical and progress order without mutation", () => {
  const games = [
    { id: "old", name: "Zelda", progress: "Abgeschlossen", addedAt: "2026-01-01T10:00:00Z" },
    { id: "new", name: "Halo", progress: "In Arbeit", addedAt: "2026-12-30T10:00:00Z" },
    { id: "middle", name: "Apex", progress: "Nicht begonnen", addedAt: "2026-06-01T10:00:00Z" }
  ];
  assert.deepEqual(sortGames(games).map(game => game.id), ["new", "middle", "old"]);
  assert.deepEqual(sortGames(games, "name").map(game => game.id), ["middle", "new", "old"]);
  assert.deepEqual(sortGames(games, "status").map(game => game.id), ["new", "middle", "old"]);
  assert.deepEqual(games.map(game => game.id), ["old", "new", "middle"]);
});
