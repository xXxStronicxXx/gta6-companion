/**
 * Pure helpers for a player's local game library.
 * These helpers do not persist data; storage remains the caller's responsibility.
 */
export function isDuplicateGame(games, candidate) {
  const name = String(candidate?.name || "").trim().toLocaleLowerCase();
  const platform = String(candidate?.platform || "");
  return Array.isArray(games) && games.some(game =>
    String(game?.name || "").trim().toLocaleLowerCase() === name &&
    String(game?.platform || "") === platform
  );
}

export function addGame(games, game) {
  const current = Array.isArray(games) ? games : [];
  if (isDuplicateGame(current, game)) {
    return { added: false, games: current, reason: "duplicate" };
  }
  return { added: true, games: [...current, game], reason: null };
}

export function removeGameById(games, id) {
  if (!Array.isArray(games)) return [];
  return games.filter(game => game?.id !== id);
}

export function updateGameById(games, id, changes) {
  if (!Array.isArray(games)) return [];
  return games.map(game => game?.id === id ? { ...game, ...changes, id: game.id } : game);
}


/**
 * Filters a personal game library by name, platform, progress, and notes.
 * An empty query returns a shallow copy of the complete library.
 */
export function searchGames(games, query = "") {
  if (!Array.isArray(games)) return [];
  const normalized = String(query || "").trim().toLocaleLowerCase();
  if (!normalized) return [...games];
  return games.filter(game => [
    game?.name, game?.platform, game?.progress, game?.notes
  ].some(value => String(value || "").toLocaleLowerCase().includes(normalized)));
}

/** Add a user-defined objective to a game without mutating existing data. */
function uniqueEntryId(items, prefix, requestedId) {
  const used = new Set(items.map(item => item?.id).filter(value => typeof value === "string"));
  const base = typeof requestedId === "string" && requestedId ? requestedId : `${prefix}-${Date.now()}`;
  if (!used.has(base)) return base;
  let suffix = 2;
  while (used.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export function addObjective(objectives, text, id = `objective-${Date.now()}`) {
  const current = Array.isArray(objectives) ? objectives : [];
  const title = String(text || "").trim();
  if (!title || title.length > 120) return { added: false, objectives: current, reason: "invalid" };
  if (current.some(item => String(item?.text || "").toLocaleLowerCase() === title.toLocaleLowerCase())) {
    return { added: false, objectives: current, reason: "duplicate" };
  }
  return { added: true, objectives: [...current, { id: uniqueEntryId(current, "objective", id), text: title, done: false, createdAt: new Date().toISOString() }], reason: null };
}

export function toggleObjective(objectives, id, done) {
  if (!Array.isArray(objectives)) return [];
  return objectives.map(item => item?.id === id ? { ...item, done: Boolean(done) } : item);
}

export function getObjectiveProgress(objectives) {
  const items = Array.isArray(objectives) ? objectives : [];
  const completed = items.filter(item => item?.done === true).length;
  return { total: items.length, completed, percent: items.length ? Math.round(completed / items.length * 100) : 0 };
}

/** Add a manually tracked achievement to a game. */
export function addAchievement(achievements, name, gamerscore = 0, id = `achievement-${Date.now()}`) {
  const current = Array.isArray(achievements) ? achievements : [];
  const title = String(name || "").trim();
  const score = Number(gamerscore);
  if (!title || title.length > 120 || !Number.isInteger(score) || score < 0 || score > 1000) {
    return { added: false, achievements: current, reason: "invalid" };
  }
  if (current.some(item => String(item?.name || "").toLocaleLowerCase() === title.toLocaleLowerCase())) {
    return { added: false, achievements: current, reason: "duplicate" };
  }
  return { added: true, achievements: [...current, { id: uniqueEntryId(current, "achievement", id), name: title, gamerscore: score, unlocked: false, createdAt: new Date().toISOString() }], reason: null };
}

export function toggleAchievement(achievements, id, unlocked) {
  if (!Array.isArray(achievements)) return [];
  return achievements.map(item => item?.id === id
    ? { ...item, unlocked: Boolean(unlocked), unlockedAt: unlocked ? new Date().toISOString() : null }
    : item);
}

export function getAchievementProgress(achievements) {
  const items = Array.isArray(achievements) ? achievements : [];
  const unlocked = items.filter(item => item?.unlocked === true);
  return {
    total: items.length,
    unlocked: unlocked.length,
    gamerscore: items.reduce((sum, item) => sum + (Number(item?.gamerscore) || 0), 0),
    unlockedGamerscore: unlocked.reduce((sum, item) => sum + (Number(item?.gamerscore) || 0), 0),
    percent: items.length ? Math.round(unlocked.length / items.length * 100) : 0
  };
}


/** Remove one manually tracked achievement without mutating the source list. */
export function removeAchievementById(achievements, id) {
  if (!Array.isArray(achievements)) return [];
  return achievements.filter(item => item?.id !== id);
}

/** Return a sorted copy of a game library without mutating stored order. */
export function sortGames(games, sortBy = "recent") {
  if (!Array.isArray(games)) return [];
  const statusOrder = { "In Arbeit": 0, "Nicht begonnen": 1, "Abgeschlossen": 2 };
  const collator = new Intl.Collator("de", { sensitivity: "base", numeric: true });
  return [...games].sort((a, b) => {
    if (sortBy === "name") return collator.compare(String(a?.name || ""), String(b?.name || ""));
    if (sortBy === "status") {
      const statusDifference = (statusOrder[a?.progress || "Nicht begonnen"] ?? 3) -
        (statusOrder[b?.progress || "Nicht begonnen"] ?? 3);
      if (statusDifference) return statusDifference;
      return collator.compare(String(a?.name || ""), String(b?.name || ""));
    }
    const aTime = Date.parse(a?.addedAt || "") || 0;
    const bTime = Date.parse(b?.addedAt || "") || 0;
    return bTime - aTime || collator.compare(String(a?.name || ""), String(b?.name || ""));
  });
}
