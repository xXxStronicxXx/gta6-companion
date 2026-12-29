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
