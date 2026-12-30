export const GAME_CATALOG = Object.freeze([
  { name: "Grand Theft Auto V", platforms: ["xbox", "playstation", "pc"] },
  { name: "Grand Theft Auto VI", platforms: ["xbox", "playstation"] },
  { name: "Forza Horizon 5", platforms: ["xbox", "pc", "playstation"] },
  { name: "Minecraft", platforms: ["xbox", "playstation", "pc", "nintendo"] },
  { name: "Fortnite", platforms: ["xbox", "playstation", "pc", "nintendo"] },
  { name: "Call of Duty: Black Ops 6", platforms: ["xbox", "playstation", "pc"] },
  { name: "Call of Duty: Warzone", platforms: ["xbox", "playstation", "pc"] },
  { name: "EA SPORTS FC 26", platforms: ["xbox", "playstation", "pc", "nintendo"] },
  { name: "Red Dead Redemption 2", platforms: ["xbox", "playstation", "pc"] },
  { name: "Cyberpunk 2077", platforms: ["xbox", "playstation", "pc"] },
  { name: "Elden Ring", platforms: ["xbox", "playstation", "pc"] },
  { name: "The Witcher 3: Wild Hunt", platforms: ["xbox", "playstation", "pc", "nintendo"] }
]);

export function searchCatalog(query, limit = 8) {
  if (typeof query !== "string" || !query.trim()) return [];
  const normalized = query.trim().toLocaleLowerCase("de-DE");
  const safeLimit = Number.isInteger(limit) ? Math.min(20, Math.max(1, limit)) : 8;
  return GAME_CATALOG.filter(game => game.name.toLocaleLowerCase("de-DE").includes(normalized)).slice(0, safeLimit);
}

export function findCatalogGame(name) {
  if (typeof name !== "string") return null;
  const normalized = name.trim().toLocaleLowerCase("de-DE");
  return GAME_CATALOG.find(game => game.name.toLocaleLowerCase("de-DE") === normalized) || null;
}
