const XP_PER_LEVEL = 1000;
const MAX_LEVEL = 70;
const MAX_PRESTIGE = 10;

export function createRankState(input = {}) {
  const xp = Number.isSafeInteger(input.xp) && input.xp >= 0 ? input.xp : 0;
  const totalXp = Number.isSafeInteger(input.totalXp) && input.totalXp >= xp ? input.totalXp : xp;
  const prestige = Number.isSafeInteger(input.prestige) && input.prestige >= 0 && input.prestige <= MAX_PRESTIGE ? input.prestige : 0;
  const awardedKeys = Array.isArray(input.awardedKeys) ? input.awardedKeys.filter(key => typeof key === "string" && key.length <= 180).slice(-2000) : [];
  return { xp, totalXp, prestige, awardedKeys };
}

export function getRankProgress(input = {}) {
  const state = createRankState(input);
  const level = Math.min(MAX_LEVEL, Math.floor(state.xp / XP_PER_LEVEL) + 1);
  const currentLevelXp = level === MAX_LEVEL ? XP_PER_LEVEL : state.xp % XP_PER_LEVEL;
  const progress = level === MAX_LEVEL ? 100 : Math.round(currentLevelXp / XP_PER_LEVEL * 100);
  return { ...state, level, maxLevel: MAX_LEVEL, maxPrestige: MAX_PRESTIGE, currentLevelXp,
    xpToNextLevel: level === MAX_LEVEL ? 0 : XP_PER_LEVEL - currentLevelXp, progress,
    canPrestige: level === MAX_LEVEL && state.prestige < MAX_PRESTIGE,
    isPrestigeComplete: level === MAX_LEVEL && state.prestige === MAX_PRESTIGE,
    title: level >= 60 ? "Kommandant" : level >= 50 ? "Oberst" : level >= 40 ? "Major" : level >= 30 ? "Hauptmann" : level >= 20 ? "Leutnant" : level >= 10 ? "Veteran" : "Rekrut" };
}

export function awardRankXp(input, amount, key) {
  const state = createRankState(input);
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 10000 || typeof key !== "string" || !key.trim() || key.length > 180) return { awarded: false, reason: "invalid", state };
  if (state.awardedKeys.includes(key)) return { awarded: false, reason: "duplicate", state };
  if (!Number.isSafeInteger(state.xp + amount) || !Number.isSafeInteger(state.totalXp + amount)) return { awarded: false, reason: "limit", state };
  state.xp += amount; state.totalXp += amount; state.awardedKeys.push(key);
  if (state.awardedKeys.length > 2000) state.awardedKeys = state.awardedKeys.slice(-2000);
  return { awarded: true, amount, state, rank: getRankProgress(state) };
}

export function prestigeRank(input) {
  const rank = getRankProgress(input);
  if (rank.level !== MAX_LEVEL) return { changed: false, reason: "level-required", state: rank };
  if (rank.prestige >= MAX_PRESTIGE) return { changed: false, reason: "prestige-limit", state: rank };
  return { changed: true, state: { ...rank, xp: 0, prestige: rank.prestige + 1 }, previousLevel: MAX_LEVEL };
}

export { MAX_LEVEL, MAX_PRESTIGE, XP_PER_LEVEL };
