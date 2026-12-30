/**
 * Builds a non-destructive cloud-sync preview from local Gamer Place data.
 * This module performs no network requests and never writes to storage.
 *
 * A caller must provide a stable local-game-id -> Supabase UUID mapping.
 * Until that mapping and the merge strategy are persisted and reviewed, this
 * preview must not be used to upload or overwrite cloud data.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HISTORY_TYPES = new Set([
  "game-added", "game-status", "objective-completed", "achievement-unlocked",
  "collectible-found", "note", "manual-sync-confirmed", "level-up", "prestige"
]);
const HISTORY_SOURCES = new Set(["manual", "screenshot", "video", "xbox"]);

function safeDate(value, fallback = null) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.toISOString() : fallback;
}

function cleanObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

/**
 * @returns { valid, preview?, errors, warnings }
 * preview contains rows only; it is deliberately not an uploader.
 */
export function buildCloudSyncPreview(input = {}) {
  const errors = [];
  const warnings = [];
  const userId = String(input.userId || "");
  if (!UUID_RE.test(userId)) errors.push("Eine gültige angemeldete Benutzer-ID fehlt.");

  const hasProfile = input.profile && typeof input.profile === "object" && !Array.isArray(input.profile);\n  const profile = cleanObject(input.profile);
  const games = Array.isArray(input.games) ? input.games : [];
  const history = Array.isArray(input.history) ? input.history : [];
  const rank = cleanObject(input.rank);
  const gameIdMap = cleanObject(input.gameIdMap);

  const mappedGames = [];
  const mappedProgress = [];
  const mappedHistory = [];
  const seenGameIds = new Set();

  for (const game of games) {
    const localId = String(game?.id ?? "");
    const cloudId = String(gameIdMap[localId] || "");
    if (!localId || !UUID_RE.test(cloudId)) {
      errors.push(`Für das lokale Spiel „${String(game?.name || "Unbenannt")}“ fehlt eine stabile Cloud-UUID.`);
      continue;
    }
    const gameName = String(game?.name || "").trim();\n    const platform = String(game?.platform || "").trim();\n    if (!gameName || gameName.length > 120 || !platform || platform.length > 40) {\n      errors.push(`Das Spiel „${gameName || "Unbenannt"}“ hat keinen gültigen Namen oder keine gültige Plattform.`);\n      continue;\n    }\n    if (seenGameIds.has(cloudId)) {
      errors.push(`Die Cloud-UUID für „${String(game?.name || localId)}“ ist doppelt vergeben.`);
      continue;
    }
    seenGameIds.add(cloudId);
    const gameData = { ...game, localId };
    delete gameData.id;
    mappedGames.push({
      id: cloudId,
      user_id: userId,
      game_name: String(game.name || "").trim(),
      platform: String(game.platform || "").trim(),
      game_data: gameData,
      ...(safeDate(game.addedAt) ? { created_at: safeDate(game.addedAt) } : {}),
      ...(safeDate(game.updatedAt) ? { updated_at: safeDate(game.updatedAt) } : {})
    });

    for (const objective of Array.isArray(game.objectives) ? game.objectives : []) {
      const key = String(objective?.id || "");
      if (!key || key.length > 180) { warnings.push(`Ein Ziel in „${game.name}“ ohne gültige ID wurde ausgelassen.`); continue; }
      mappedProgress.push({
        user_id: userId, user_game_id: cloudId, item_type: "objective",
        item_key: key, state: objective.done ? "completed" : "unknown",
        progress: null, source: "manual"
      });
    }
    for (const achievement of Array.isArray(game.achievements) ? game.achievements : []) {
      const key = String(achievement?.id || "");
      if (!key || key.length > 180) { warnings.push(`Ein Erfolg in „${game.name}“ ohne gültige ID wurde ausgelassen.`); continue; }
      mappedProgress.push({
        user_id: userId, user_game_id: cloudId, item_type: "achievement",
        item_key: key, state: achievement.unlocked ? "completed" : "unknown",
        progress: null, source: "manual"
      });
    }
  }

  for (const event of history) {
    const type = String(event?.type || "");
    const source = String(event?.source || "manual");
    if (!HISTORY_TYPES.has(type) || !HISTORY_SOURCES.has(source)) {
      warnings.push("Ein nicht unterstütztes Verlaufsereignis wurde ausgelassen.");
      continue;
    }
    const localGameId = event?.gameId == null ? "" : String(event.gameId);
    const cloudGameId = localGameId ? String(gameIdMap[localGameId] || "") : "";
    if (localGameId && !UUID_RE.test(cloudGameId)) {
      warnings.push(`Ein Verlaufseintrag zu „${localGameId}“ bleibt ohne Spielverknüpfung.`);
    }
    const occurredAt = safeDate(event?.occurredAt);
    if (!occurredAt || !String(event?.title || "").trim()) {
      warnings.push("Ein ungültiger Verlaufseintrag wurde ausgelassen.");
      continue;
    }
    mappedHistory.push({
      user_id: userId,
      user_game_id: UUID_RE.test(cloudGameId) ? cloudGameId : null,
      event_type: type,
      title: String(event.title).trim().slice(0, 160),
      details: String(event.details || "").slice(0, 1000),
      source,
      occurred_at: occurredAt,
      dedupe_key: event.dedupeKey ? String(event.dedupeKey).slice(0, 180) : null
    });
  }

  if (profile.avatarData) warnings.push("Das Profilbild (lokale Base64-Daten) ist bewusst nicht Teil der Vorschau.");
  const profileRow = {
    user_id: userId,
    display_name: String(profile.name || "Player").trim().slice(0, 40) || "Player",
    bio: String(profile.bio || "").slice(0, 300),
    profile_data: {
      avatarStyle: profile.avatarStyle || "initials",
      background: profile.background || "graphite",
      rank: {
        xp: Number.isSafeInteger(rank.xp) && rank.xp >= 0 ? rank.xp : 0,
        totalXp: Number.isSafeInteger(rank.totalXp) && rank.totalXp >= 0 ? rank.totalXp : 0,
        prestige: Number.isSafeInteger(rank.prestige) && rank.prestige >= 0 ? rank.prestige : 0
      }
    },
    ...(safeDate(profile.updatedAt) ? { updated_at: safeDate(profile.updatedAt) } : {})
  };

  if (games.length !== mappedGames.length) warnings.push("Mindestens ein Spiel konnte wegen fehlender oder doppelter UUID nicht abgebildet werden.");
  if (errors.length) return { valid: false, errors, warnings };
  return {
    valid: true,
    errors,
    warnings,
    preview: {
      player_profiles: hasProfile ? [profileRow] : [],
      user_games: mappedGames,
      game_progress: mappedProgress,
      game_history: mappedHistory,
      xp_ledger: [],
      coin_ledger: []
    }
  };
}
