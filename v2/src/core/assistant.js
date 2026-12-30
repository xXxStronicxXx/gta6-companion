export function buildAssistantContext({ profile, games, rank, history }) {
  const safeProfile = profile && typeof profile === "object" ? { name: String(profile.name || "Spieler").slice(0, 40) } : { name: "Spieler" };
  const safeGames = Array.isArray(games) ? games.map(game => ({
    name: String(game.name || "Unbenanntes Spiel").slice(0, 100),
    platform: String(game.platform || "unbekannt").slice(0, 30),
    progress: String(game.progress || "Nicht begonnen").slice(0, 40)
  })) : [];
  const safeHistory = Array.isArray(history) ? history.slice(0, 5).map(event => ({
    title: String(event.title || "Aktivität").slice(0, 100),
    occurredAt: String(event.occurredAt || "")
  })) : [];
  return {
    profile: safeProfile,
    games: safeGames,
    rank: rank && typeof rank === "object" ? {
      level: Number(rank.level) || 1,
      title: String(rank.title || "Rekrut"),
      prestige: Number(rank.prestige) || 0,
      totalXp: Number(rank.totalXp) || 0,
      progress: Number(rank.progress) || 0,
      xpToNextLevel: Number(rank.xpToNextLevel) || 0
    } : { level: 1, title: "Rekrut", prestige: 0, totalXp: 0, progress: 0, xpToNextLevel: 1000 },
    history: safeHistory
  };
}

export function getLocalAssistantReply(message, context) {
  const query = String(message || "").trim().toLocaleLowerCase("de-DE");
  if (!query) return "Schreib mir kurz, wobei ich helfen soll.";
  if (/^(hi|hallo|hey|moin)\\b/.test(query)) return `Hey ${context.profile.name}! Was möchtest du in Gamer Place machen?`;
  if (/level|rang|prestige|xp/.test(query)) {
    const next = context.rank.level >= 70 ? (context.rank.prestige < 10 ? "Du kannst Prestige aktivieren." : "Du hast das maximale Prestige erreicht.") : `Noch ${context.rank.xpToNextLevel} XP bis zum nächsten Level.`;
    return `Dein aktueller Rang: ${context.rank.title}, Level ${context.rank.level}, Prestige ${context.rank.prestige}. Insgesamt ${context.rank.totalXp.toLocaleString("de-DE")} XP. ${next}`;
  }
  if (/spiel|game|bibliothek|library/.test(query)) {
    if (!context.games.length) return "Deine Spielebibliothek ist noch leer. Füge zuerst ein Spiel hinzu; danach kann ich dir den Überblick anzeigen.";
    const list = context.games.slice(0, 8).map(game => `• ${game.name} — ${game.progress} (${game.platform})`).join("\\n");
    return `Du hast ${context.games.length} Spiel(e) in deiner lokalen Bibliothek:\\n${list}`;
  }
  if (/aktivität|history|chronik/.test(query)) {
    if (!context.history.length) return "In deiner Gaming-History sind noch keine Aktivitäten gespeichert.";
    return "Deine letzten Aktivitäten:\\n" + context.history.map(event => `• ${event.title}`).join("\\n");
  }
  if (/hilfe|kannst du|was kannst/.test(query)) return "Ich kann in dieser Vorschau deinen lokalen Rang, deine Spielebibliothek und die letzten Aktivitäten zusammenfassen. Eine echte KI-Verbindung und Aktionen wie Änderungen an Spielständen sind noch nicht aktiv.";
  return "Ich bin aktuell im lokalen Vorschau-Modus. Ich kann Rang, XP, deine Spielebibliothek und die letzten Aktivitäten aus Gamer Place anzeigen. Für freie KI-Antworten fehlt noch die geschützte Backend-Verbindung.";
}
