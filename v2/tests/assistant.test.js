import test from "node:test";
import assert from "node:assert/strict";
import { buildAssistantContext, getLocalAssistantReply } from "../src/core/assistant.js";

test("assistant context exposes only bounded profile, game, rank and history fields", () => {
  const context = buildAssistantContext({
    profile: { name: "Player", bio: "private bio", email: "private@example.test" },
    games: [{ name: "Halo", platform: "xbox", progress: "In Arbeit", notes: "private notes" }],
    rank: { level: 4, title: "Veteran", prestige: 2, totalXp: 3400, progress: 40, xpToNextLevel: 600, secret: "hidden" },
    history: Array.from({ length: 7 }, (_, i) => ({ title: `Event ${i}`, occurredAt: "2026-12-30", private: true }))
  });
  assert.deepEqual(Object.keys(context.profile), ["name"]);
  assert.deepEqual(Object.keys(context.games[0]), ["name", "platform", "progress"]);
  assert.equal(context.rank.level, 4);
  assert.equal("secret" in context.rank, false);
  assert.equal(context.history.length, 5);
  assert.equal("private" in context.history[0], false);
});

test("assistant answers rank, game and history questions from supplied context", () => {
  const context = buildAssistantContext({
    profile: { name: "Arno" },
    games: [{ name: "Halo Infinite", platform: "xbox", progress: "In Arbeit" }],
    rank: { level: 12, title: "Veteran", prestige: 1, totalXp: 11100, xpToNextLevel: 500 },
    history: [{ title: "Spiel hinzugefügt" }]
  });
  assert.match(getLocalAssistantReply("Wie ist mein Rang?", context), /Level 12/);
  assert.match(getLocalAssistantReply("Zeig meine Spiele", context), /Halo Infinite/);
  assert.match(getLocalAssistantReply("Letzte Aktivitäten", context), /Spiel hinzugefügt/);
  assert.match(getLocalAssistantReply("Hallo", context), /Arno/);
});

test("assistant is transparent when a request needs the real AI service", () => {
  const context = buildAssistantContext({});
  assert.match(getLocalAssistantReply("Erzähl mir etwas über Elden Ring", context), /Backend-Verbindung/);
});
