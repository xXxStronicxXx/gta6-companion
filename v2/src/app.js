import { readJson, readText, writeJson, writeText } from "./core/storage.js";
import { validateGame } from "./core/validation.js";
import { addGame, removeGameById, searchGames, sortGames, updateGameById, addObjective, toggleObjective, getObjectiveProgress, addAchievement, toggleAchievement, getAchievementProgress, removeAchievementById } from "./core/library.js";
import { buildProfile } from "./core/profile.js";
import { addHistoryEvent, filterHistoryEvents } from "./core/history.js";
import { getRankProgress, awardRankXp, prestigeRank } from "./core/ranks.js";
import { findCatalogGame, searchCatalog } from "./core/catalog.js";
import { buildAssistantContext, getLocalAssistantReply } from "./core/assistant.js";
import { createScanBatch, addScanFiles, removeScanItem, clearScanBatch, normalizeScanBatch, getScanBatchSummary } from "./core/smart-sync.js";
import { initAuthUI, getAuthenticatedUser, askGamingAssistant } from "./core/auth.js";
import { prepareLocalCloudPreview } from "./core/cloud-preview.js";

const app = {
  version: "0.35.1",
  storageKey: "gamer-place-foundation",
  tutorialKey: "gamer-place-tutorial-complete",
  profileKey: "gamer-place-demo-profile",
  tutorialStep: 0,
  messageTimer: null,
  runtimeErrors: [],
  profileAvatarData: ""
};

const tutorialSteps = [
  { title: "Willkommen in deinem Gaming-Hub.", copy: "Gamer Place bündelt deine Spiele, Fortschritte, Guides und Community an einem Ort. Die Einführung kannst du jederzeit erneut öffnen." },
  { title: "Richte dein Spielerprofil ein.", copy: "Wähle später deinen Spielernamen, ein eigenes Profilbild und einen Hintergrund. Dein Level, Emblem und Prestige werden separat durch dein Spielerprofil-System dargestellt." },
  { title: "Füge deine eigenen Games hinzu.", copy: "Deine Bibliothek bleibt persönlich. Für jedes Spiel kannst du Fortschritt, Story, Erfolge, Fundorte und eigene Ziele verwalten." },
  { title: "Halte deinen Fortschritt aktuell.", copy: "Smart Sync soll Screenshots und Clips gesammelt auswerten, doppelte Einträge erkennen und Änderungen zur Bestätigung vorlegen." },
  { title: "Entdecke, spiele und steige auf.", copy: "Mit bestätigten Aktivitäten sammelst du XP und Coins. Challenges, Guides und Community helfen dir auf deinem Weg." }
];

function openTutorial() {
  app.tutorialStep = 0;
  renderTutorialStep();
  document.querySelector("#tutorial-modal").hidden = false;
  document.querySelector("#close-tutorial").focus();
}

function closeTutorial() {
  document.querySelector("#tutorial-modal").hidden = true;
  writeText(app.tutorialKey, "seen");
}

function renderTutorialStep() {
  const step = tutorialSteps[app.tutorialStep];
  document.querySelector("#tutorial-step-label").textContent = `SCHRITT ${app.tutorialStep + 1} VON ${tutorialSteps.length}`;
  document.querySelector("#tutorial-title").textContent = step.title;
  document.querySelector("#tutorial-copy").textContent = step.copy;
  document.querySelector("#tutorial-progress-bar").style.width = `${((app.tutorialStep + 1) / tutorialSteps.length) * 100}%`;
  const next = document.querySelector("#tutorial-next");
  next.innerHTML = app.tutorialStep === tutorialSteps.length - 1 ? "Los geht's <span>↗</span>" : "Weiter <span>→</span>";
}

function initNavigation() {
  const links = [...document.querySelectorAll(".nav-link, .mobile-nav a")];

  function syncActiveNavigation() {
    const currentHash = window.location.hash || "#overview";
    links.forEach(link => {
      const active = link.getAttribute("href") === currentHash;
      link.classList.toggle("active", active);
      if (link.classList.contains("nav-link")) {
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    });
  }

  links.forEach(link => link.addEventListener("click", () => {
    // The browser updates the hash after this handler; keep the active state in sync.
    window.requestAnimationFrame(syncActiveNavigation);
  }));
  window.addEventListener("hashchange", syncActiveNavigation);
  window.addEventListener("popstate", syncActiveNavigation);
  syncActiveNavigation();
}

function readProfile() {
  return readJson(app.profileKey, null);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "GP";
}

function renderProfile(profile) {
  const name = profile?.name || "Dein Profil";
  const avatarMarks = { initials: profile?.name ? initials(profile.name) : "GP", pilot: "✦", ghost: "◈", crown: "♛", bolt: "ϟ", orbit: "◎" };
  const mark = avatarMarks[profile?.avatarStyle || "initials"] || avatarMarks.initials;
  document.querySelectorAll(".profile-chip strong").forEach(node => node.textContent = name);
  document.querySelectorAll(".profile-chip .avatar, #rail-avatar, #profile-preview-avatar").forEach(node => {
    node.textContent = mark;
    node.style.backgroundImage = profile?.avatarData ? `url("${profile.avatarData}")` : "";
    node.classList.toggle("has-custom-image", Boolean(profile?.avatarData));
  });
  const railName = document.querySelector("#rail-player-name");
  if (railName) railName.textContent = name;
  document.querySelector("#profile-preview-name").textContent = name;
  const preview = document.querySelector(".profile-preview");
  if (preview) preview.dataset.profileBackground = profile?.background || "graphite";
  const upload = document.querySelector("#player-avatar-upload");
  if (upload) upload.value = "";
}

function openProfile() {
  const profile = readProfile();
  document.querySelector("#player-name").value = profile?.name || "";
  document.querySelector("#player-bio").value = profile?.bio || "";
  document.querySelector("#player-avatar-style").value = profile?.avatarStyle || "initials";
  document.querySelector("#player-background").value = profile?.background || "graphite";
  app.profileAvatarData = profile?.avatarData || "";
  renderProfile(profile);
  document.querySelector("#profile-modal").hidden = false;
  document.querySelector("#player-name").focus();
}

function closeProfile() {
  document.querySelector("#profile-modal").hidden = true;
}

function initProfile() {
  const profile = readProfile();
  renderProfile(profile);
  document.querySelector("#open-profile").addEventListener("click", openProfile);
  document.querySelector("#rail-open-profile")?.addEventListener("click", openProfile);
  document.querySelector("#close-profile").addEventListener("click", closeProfile);
  document.querySelector("#cancel-profile").addEventListener("click", closeProfile);
  document.querySelector("#player-background").addEventListener("change", event => { document.querySelector(".profile-preview").dataset.profileBackground = event.target.value; });
  document.querySelector("#player-avatar-upload").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 500 * 1024) { event.target.value = ""; showAppMessage("Bitte ein JPG-, PNG- oder WebP-Bild bis 500 KB wählen.", "error"); return; }
    const reader = new FileReader();
    reader.onload = () => { app.profileAvatarData = String(reader.result || ""); const previewAvatar = document.querySelector("#profile-preview-avatar"); previewAvatar.style.backgroundImage = app.profileAvatarData ? `url("${app.profileAvatarData}")` : ""; previewAvatar.classList.toggle("has-custom-image", Boolean(app.profileAvatarData)); };
    reader.onerror = () => showAppMessage("Das Bild konnte nicht gelesen werden.", "error");
    reader.readAsDataURL(file);
  });
  document.querySelector("#remove-profile-image").addEventListener("click", () => { app.profileAvatarData = ""; const avatar = document.querySelector("#profile-preview-avatar"); avatar.style.backgroundImage = ""; avatar.classList.remove("has-custom-image"); document.querySelector("#player-avatar-upload").value = ""; });
  document.querySelector("#player-avatar-style").addEventListener("change", () => {
    const current = readProfile() || {};
    renderProfile({ ...current, name: document.querySelector("#player-name").value.trim() || "Dein Profil", avatarStyle: document.querySelector("#player-avatar-style").value, avatarData: app.profileAvatarData, background: document.querySelector("#player-background").value });
  });
  document.querySelector("#player-name").addEventListener("input", event => {
    const name = event.target.value.trim() || "Dein Profil";
    document.querySelector("#profile-preview-name").textContent = name;
    const style = document.querySelector("#player-avatar-style").value;
    const marks = { initials: name === "Dein Profil" ? "GP" : initials(name), pilot: "✦", ghost: "◈", crown: "♛", bolt: "ϟ", orbit: "◎" };
    document.querySelector("#profile-preview-avatar").textContent = marks[style] || marks.initials;
  });
  document.querySelector("#profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.querySelector("#player-name").value.trim();
    const bio = document.querySelector("#player-bio").value.trim();
    const avatarStyle = document.querySelector("#player-avatar-style").value;
    const validation = buildProfile({ name, bio, avatarStyle, avatarData: app.profileAvatarData, background: document.querySelector("#player-background").value });
    if (!validation.valid) {
      showAppMessage(validation.message, "error");
      return;
    }
    const saved = validation.value;
    if (!writeJson(app.profileKey, saved)) {
      showAppMessage("Profil konnte nicht gespeichert werden. Bitte prüfe den Gerätespeicher.", "error");
      return;
    }
    renderProfile(saved);
    closeProfile();
  });
  document.querySelector("#profile-modal").addEventListener("click", event => {
    if (event.target.id === "profile-modal") closeProfile();
  });
}

const rankKey = "gamer-place-rank-state";

function readRankState() {
  const saved = readJson(rankKey, {});
  return saved && typeof saved === "object" ? saved : {};
}

function renderRank() {
  const rank = getRankProgress(readRankState());
  const insignia = rank.prestige ? `P${rank.prestige}` : rank.level >= 60 ? "✦" : rank.level >= 40 ? "★" : rank.level >= 20 ? "Ⅲ" : rank.level >= 10 ? "Ⅱ" : "Ⅰ";
  const tier = rank.prestige ? "prestige" : rank.level >= 60 ? "commander" : rank.level >= 40 ? "veteran" : rank.level >= 20 ? "elite" : rank.level >= 10 ? "experienced" : "recruit";
  const setText = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
  const badge = document.querySelector("#rank-badge");
  if (badge) { badge.textContent = insignia; badge.dataset.tier = tier; badge.setAttribute("aria-label", `Level ${rank.level}, ${rank.title}`); }
  setText("#rank-prestige-emblem", rank.prestige ? `PRESTIGE ${rank.prestige} / 10` : "STANDARD");
  setText("#rank-level", `Level ${rank.level}`);
  setText("#rank-title", rank.title);
  setText("#rank-xp", `${rank.currentLevelXp.toLocaleString("de-DE")} XP`);
  setText("#rank-next", rank.level === 70 ? "Prestige verfügbar" : `${rank.xpToNextLevel.toLocaleString("de-DE")} XP bis Level ${rank.level + 1}`);
  setText("#rank-total-xp", `${rank.totalXp.toLocaleString("de-DE")} XP insgesamt gesammelt`);
  const bar = document.querySelector("#rank-progress-bar");
  if (bar) bar.style.width = `${rank.progress}%`;
  setText("#rail-xp-percent", `${rank.progress}%`);
  setText("#rail-xp-current", `${rank.currentLevelXp.toLocaleString("de-DE")} XP`);
  setText("#rail-xp-next", rank.level === 70 ? "Prestige" : `${(rank.level * 1000).toLocaleString("de-DE")} XP`);
  const railBar = document.querySelector("#rail-xp-bar");
  if (railBar) railBar.style.width = `${rank.progress}%`;
  const prestige = document.querySelector("#rank-prestige");
  if (prestige) prestige.hidden = !rank.canPrestige;
  setText("#rank-screen-level", `LEVEL ${rank.level} / 70`);
  setText("#rank-screen-emblem", insignia);
  setText("#rank-screen-title-name", rank.title.toUpperCase());
  setText("#rail-player-rank", `LEVEL ${rank.level} · ${rank.title}`);
  document.querySelectorAll(".profile-chip small").forEach(node => { node.textContent = `Level ${rank.level} · ${rank.title}`; });
  if (prestige) prestige.textContent = `PRESTIGE ${rank.prestige + 1} AKTIVIEREN`;
  setText("#rank-screen-prestige", `PRESTIGE ${rank.prestige} / 10`);
  setText("#rank-screen-total-xp", `${rank.totalXp.toLocaleString("de-DE")} XP GESAMT`);
  const screenBar = document.querySelector("#rank-screen-progress");
  if (screenBar) screenBar.style.width = `${rank.progress}%`;
  const prestigeList = document.querySelector("#prestige-ladder");
  if (prestigeList) prestigeList.innerHTML = Array.from({ length: 10 }, (_, i) => { const n = i + 1; const state = n <= rank.prestige ? "ERREICHT" : n === rank.prestige + 1 && rank.canPrestige ? "BEREIT" : "GESPERRT"; return `<div class="prestige-item"><b>${String(n).padStart(2, "0")}</b><strong>PRESTIGE ${n}</strong><small>${state}</small></div>`; }).join("");
  const levelList = document.querySelector("#rank-level-ladder");
  if (levelList) levelList.innerHTML = Array.from({ length: 70 }, (_, i) => { const n = i + 1; const state = n < rank.level ? "✓" : n === rank.level ? "AKTUELL" : "—"; const title = n >= 60 ? "KOMMANDANT" : n >= 50 ? "OBERST" : n >= 40 ? "MAJOR" : n >= 30 ? "HAUPTMANN" : n >= 20 ? "LEUTNANT" : n >= 10 ? "VETERAN" : "REKRUT"; return `<div class="rank-level-item${n === rank.level ? " current" : ""}"${n === rank.level ? ` aria-current="step"` : ""} title="Level ${n} · ${title}"><b>${String(n).padStart(2, "0")}</b><span>${title}</span><small>${state}</small></div>`; }).join("");
}

function playRankUpSound() {
  if (!readSettings().sounds) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.exponentialRampToValueAtTime(0.05, context.currentTime + 0.035);
    master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.05);
    master.connect(context.destination);
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = index === 3 ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, context.currentTime + index * 0.105);
      envelope.gain.exponentialRampToValueAtTime(index === 3 ? 0.48 : 0.24, context.currentTime + index * 0.105 + 0.025);
      envelope.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + index * 0.105 + 0.48);
      oscillator.connect(envelope); envelope.connect(master);
      oscillator.start(context.currentTime + index * 0.105);
      oscillator.stop(context.currentTime + index * 0.105 + 0.5);
    });
    window.setTimeout(() => context.close(), 1500);
  } catch { /* Audio remains optional. */ }
}
function awardExperience(amount, key) {
  const result = awardRankXp(readRankState(), amount, key);
  if (!result.awarded) return false;
  if (!writeJson(rankKey, result.state)) { showAppMessage("XP konnten nicht gespeichert werden. Bitte prüfe den Gerätespeicher.", "error"); return false; }
  const previousLevel = getRankProgress({ ...result.state, xp: Math.max(0, result.state.xp - amount) }).level;
  renderRank();
  if (result.rank && result.rank.level > previousLevel) playRankUpSound();
  showAppMessage(`+${amount} XP gesammelt!`, "success");
  return true;
}

function initRank() {
  renderRank();
  document.querySelector("#rank-prestige").addEventListener("click", () => {
    const result = prestigeRank(readRankState());
    if (!result.changed) return;
    if (!window.confirm(`Prestige ${result.state.prestige} aktivieren? Dein Level startet wieder bei 1. Deine gesamte XP bleibt erhalten.`)) return;
    if (!writeJson(rankKey, result.state)) { showAppMessage("Prestige konnte nicht gespeichert werden.", "error"); return; }
    renderRank();
    showAppMessage(`Prestige ${result.state.prestige} erreicht!`, "success");
  });
}
function readGames() {
  const games = readJson("gamer-place-demo-games", []);
  return Array.isArray(games) ? games : [];
}

const historyKey = "gamer-place-demo-history";

function readHistory() {
  const events = readJson(historyKey, []);
  return Array.isArray(events) ? events : [];
}

function recordHistory(input) {
  const result = addHistoryEvent(readHistory(), input);
  if (!result.added) return false;
  return writeJson(historyKey, result.events);
}

function renderHistory() {
  const type = document.querySelector("#history-type").value;
  const source = document.querySelector("#history-source").value;
  const query = document.querySelector("#history-search").value;
  const events = filterHistoryEvents(readHistory(), { type, source, query });
  const list = document.querySelector("#history-list");
  list.replaceChildren();
  document.querySelector("#history-count").textContent = String(readHistory().length);
  renderDashboardPreview();
  if (!events.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = readHistory().length ? "Keine passenden Aktivitäten gefunden." : "Noch keine Aktivitäten. Sobald du Spiele, Ziele oder Erfolge pflegst, erscheint hier deine persönliche Chronik.";
    list.append(empty);
    return;
  }
  events.forEach(event => {
    const item = document.createElement("article");
    item.className = "history-item";
    const marker = document.createElement("span");
    marker.className = "history-marker";
    marker.setAttribute("aria-hidden", "true");
    marker.textContent = event.type === "achievement-unlocked" ? "✧" : event.type === "objective-completed" ? "✓" : "▣";
    const body = document.createElement("div");
    body.className = "history-item-body";
    const title = document.createElement("strong");
    title.textContent = event.title;
    const detail = document.createElement("p");
    detail.textContent = event.details || "Manuell in Gamer Place erfasst";
    const meta = document.createElement("small");
    const game = readGames().find(entry => entry.id === event.gameId);
    meta.textContent = [new Date(event.occurredAt).toLocaleString("de-DE"), game?.name, "Quelle: " + event.source].filter(Boolean).join(" · ");
    body.append(title, detail, meta);
    item.append(marker, body);
    list.append(item);
  });
}

function initHistory() {
  ["#history-type", "#history-source", "#history-search"].forEach(selector => {
    const control = document.querySelector(selector);
    control.addEventListener(selector === "#history-search" ? "input" : "change", renderHistory);
  });
  renderHistory();
}



function renderActivitySummary() {
  const events = readHistory();
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    const count = events.filter(event => {
      const time = new Date(event.occurredAt);
      return time >= date && time < next;
    }).length;
    return { date, count };
  });
  const max = Math.max(1, ...days.map(day => day.count));
  const bars = document.querySelectorAll("#activity-bars i");
  const labels = document.querySelectorAll("#activity-days span");
  days.forEach((day, index) => {
    const height = day.count ? Math.max(12, Math.round(day.count / max * 100)) : 3;
    if (bars[index]) {
      bars[index].style.height = `${height}%`;
      bars[index].title = `${day.count} Aktivität(en)`;
      bars[index].setAttribute("aria-label", `${day.date.toLocaleDateString("de-DE")}: ${day.count} Aktivitäten`);
      bars[index].classList.toggle("has-activity", day.count > 0);
    }
    if (labels[index]) labels[index].textContent = day.date.toLocaleDateString("de-DE", { weekday: "short" }).replace(".", "").toUpperCase();
  });
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const summary = document.querySelector("#activity-summary");
  if (summary) summary.textContent = total ? `${total} protokollierte Aktion(en) in den letzten 7 Tagen.` : "Noch keine protokollierten Aktionen in den letzten 7 Tagen.";
}

function renderDashboardPreview() {
  const allGames = readGames();
  const gameMetric = document.querySelector("#dashboard-game-total");
  if (gameMetric) gameMetric.textContent = String(allGames.length);
  const games = allGames.slice().sort((a, b) => String(b.addedAt || "").localeCompare(String(a.addedAt || ""))).slice(0, 2);
  const recent = document.querySelector("#recent-game-list");
  if (recent) {
    recent.replaceChildren();
    if (!games.length) {
      const empty = document.createElement("article");
      empty.className = "game-tile game-placeholder-one";
      empty.innerHTML = '<div class="game-art-label">DEINE BIBLIOTHEK</div><div><span class="game-status">NOCH NICHT VERKNÜPFT</span><h3>Dein erstes Game</h3><p>Füge ein Spiel hinzu, um hier deinen Fortschritt zu sehen.</p></div>';
      recent.append(empty);
      const sync = document.createElement("article");
      sync.className = "game-tile game-placeholder-two";
      sync.innerHTML = '<div class="game-art-label">SMART SYNC</div><div><span class="game-status">BEREIT FÜR DEINEN START</span><h3>Fortschritt synchronisieren</h3><p>Scans und Spielstände später gesammelt abgleichen.</p></div>';
      recent.append(sync);
    } else {
      games.forEach((game, index) => {
        const tile = document.createElement("article");
        const gameKey = String(game.name || "").toLowerCase();
        const artClass = /forza|need for speed|the crew|gran turismo/.test(gameKey) ? "game-art-racing" : /minecraft|elden ring|witcher|red dead|rdr2|cyberpunk/.test(gameKey) ? "game-art-fantasy" : /call of duty|warzone|fortnite|gta|grand theft auto/.test(gameKey) ? "game-art-urban" : index ? "game-placeholder-two" : "game-placeholder-one";
        tile.className = `game-tile ${artClass}`;
        const label = document.createElement("div");
        label.className = "game-art-label";
        label.textContent = game.platform.toUpperCase();
        const body = document.createElement("div");
        const status = document.createElement("span");
        status.className = "game-status";
        status.textContent = game.progress || "NICHT BEGONNEN";
        const title = document.createElement("h3");
        title.textContent = game.name;
        const copy = document.createElement("p");
        const objectiveProgress = getObjectiveProgress(Array.isArray(game.objectives) ? game.objectives : []);
        const achievementProgress = getAchievementProgress(Array.isArray(game.achievements) ? game.achievements : []);
        const progressParts = [];
        if (objectiveProgress.total) progressParts.push(`Ziele ${objectiveProgress.completed}/${objectiveProgress.total}`);
        if (achievementProgress.total) {
          progressParts.push(`Erfolge ${achievementProgress.unlocked}/${achievementProgress.total}`);
          progressParts.push(`GS ${achievementProgress.unlockedGamerscore}/${achievementProgress.gamerscore}`);
        }
        copy.textContent = progressParts.length ? progressParts.join(" · ") : "Dein persönlicher Game Hub";
        copy.className = "dashboard-game-progress";
        body.append(status, title, copy);
        tile.append(label, body);
        tile.addEventListener("click", () => openGameHub(game.id));
        tile.setAttribute("role", "button");
        tile.setAttribute("tabindex", "0");
        tile.setAttribute("aria-label", `${game.name} Game Hub öffnen`);
        tile.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openGameHub(game.id); } });
        recent.append(tile);
      });
    }
  }
  const achievementStats = allGames.reduce((totals, game) => {
    const entries = Array.isArray(game.achievements) ? game.achievements : [];
    totals.total += entries.length;
    totals.unlocked += entries.filter(item => item?.unlocked).length;
    return totals;
  }, { unlocked: 0, total: 0 });
  const achievementTotal = document.querySelector("#achievement-total");
  if (achievementTotal) achievementTotal.textContent = `${achievementStats.unlocked} / ${achievementStats.total}`;
  renderActivitySummary();
  const rail = document.querySelector("#rail-activity-list");
  if (rail) {
    rail.replaceChildren();
    const events = readHistory().slice(0, 3);
    if (!events.length) {
      const empty = document.createElement("div");
      empty.className = "rail-notice";
      empty.innerHTML = "<b>Willkommen bei Gamer Place</b><small>Füge dein erstes Spiel hinzu.</small>";
      rail.append(empty);
    } else {
      events.forEach(event => {
        const item = document.createElement("div");
        item.className = "rail-notice";
        const title = document.createElement("b");
        title.textContent = event.title;
        const detail = document.createElement("small");
        detail.textContent = new Date(event.occurredAt).toLocaleString("de-DE");
        item.append(title, detail);
        rail.append(item);
      });
    }
  }
}

function renderGames(query = document.querySelector("#library-search")?.value || "") {
  const allGames = readGames();
  const platformFilter = document.querySelector("#library-platform-filter")?.value || "";
  const statusFilter = document.querySelector("#library-status-filter")?.value || "";
  const sortBy = document.querySelector("#library-sort")?.value || "recent";
  const resetFilters = document.querySelector("#library-reset-filters");
  if (resetFilters) resetFilters.hidden = !(String(query || "").trim() || platformFilter || statusFilter);
  const games = sortGames(searchGames(allGames, query).filter(game =>
    (!platformFilter || game.platform === platformFilter) &&
    (!statusFilter || (game.progress || "Nicht begonnen") === statusFilter)
  ), sortBy);
  const list = document.querySelector("#library-list");
  document.querySelector("#game-count").textContent = games.length === allGames.length
    ? allGames.length + (allGames.length === 1 ? " SPIEL" : " SPIELE")
    : games.length + " von " + allGames.length + " SPIELEN";
  const railTotal = document.querySelector("#rail-game-total");
  if (railTotal) railTotal.textContent = String(allGames.length);
  renderDashboardPreview();
  if (!allGames.length) {
    list.innerHTML = '<div class="library-empty"><span>▣</span><strong>Deine Bibliothek wartet auf dich.</strong><p>Füge dein erstes Spiel hinzu. Deine Einträge bleiben in dieser Demo lokal auf diesem Gerät.</p></div>';
    return;
  }
  if (!games.length) {
    list.innerHTML = '<div class="library-empty"><span>⌕</span><strong>Kein passendes Spiel gefunden.</strong><p>Ändere deinen Suchbegriff, um deine Bibliothek erneut zu durchsuchen.</p></div>';
    return;
  }
  list.replaceChildren();
  games.forEach(game => {
    const card = document.createElement("article");
    card.className = "library-game";
    const platform = document.createElement("span");
    platform.className = "game-platform";
    platform.textContent = game.platform.toUpperCase();
    const title = document.createElement("h3");
    title.textContent = game.name;
    const status = document.createElement("p");
    status.className = "game-card-status";
    status.textContent = game.progress || "Nicht begonnen";
    const objectives = getObjectiveProgress(Array.isArray(game.objectives) ? game.objectives : []);
    const achievements = getAchievementProgress(Array.isArray(game.achievements) ? game.achievements : []);
    const stats = document.createElement("div");
    stats.className = "game-card-stats";
    if (objectives.total) {
      const objectiveStat = document.createElement("span");
      objectiveStat.textContent = `Ziele ${objectives.completed}/${objectives.total}`;
      stats.append(objectiveStat);
    }
    if (achievements.total) {
      const achievementStat = document.createElement("span");
      achievementStat.textContent = `Erfolge ${achievements.unlocked}/${achievements.total}`;
      stats.append(achievementStat);
      const scoreStat = document.createElement("span");
      scoreStat.textContent = `GS ${achievements.unlockedGamerscore}/${achievements.gamerscore}`;
      stats.append(scoreStat);
    }
    const progressTracks = [];
    if (objectives.total) {
      const track = document.createElement("div");
      track.className = "game-card-progress";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `Spielziele für ${game.name}`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(objectives.percent));
      const fill = document.createElement("span");
      fill.style.width = `${objectives.percent}%`;
      track.append(fill);
      progressTracks.push(track);
    }
    if (achievements.total) {
      const track = document.createElement("div");
      track.className = "game-card-progress achievement-progress";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `Erfolgsfortschritt für ${game.name}`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(achievements.percent));
      const fill = document.createElement("span");
      fill.style.width = `${achievements.percent}%`;
      track.append(fill);
      progressTracks.push(track);
    }
    card.append(platform, title, status, stats, ...progressTracks);
    const open = document.createElement("button");
    open.type = "button";
    open.className = "game-hub-button";
    open.textContent = "Game Hub öffnen ↗";
    open.addEventListener("click", () => openGameHub(game.id));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Aus Bibliothek entfernen";
    remove.setAttribute("aria-label", `${game.name} entfernen`);
    remove.addEventListener("click", () => {
      const remaining = removeGameById(readGames(), game.id);
      if (!writeJson("gamer-place-demo-games", remaining)) {
        showAppMessage("Spiel konnte nicht entfernt werden. Bitte prüfe den Gerätespeicher.", "error");
        return;
      }
      renderGames();
    });
    card.append(open, remove);
    list.append(card);
  });
}

let activeGameId = null;

function openGameHub(id) {
  const game = readGames().find(item => item.id === id);
  if (!game) return;
  activeGameId = id;
  document.querySelector("#game-modal-title").textContent = game.name;
  document.querySelector("#game-modal-platform").textContent = game.platform.toUpperCase();
  document.querySelector("#game-progress").value = game.progress || "Nicht begonnen";
  document.querySelector("#game-notes").value = game.notes || "";
  renderObjectives(game);
  renderAchievements(game);
  document.querySelector("#new-objective").value = "";
  document.querySelector("#new-achievement").value = "";
  document.querySelector("#new-achievement-score").value = "0";
  document.querySelector("#game-modal").hidden = false;
  document.querySelector("#game-progress").focus();
}

function renderObjectives(game) {
  const objectives = Array.isArray(game.objectives) ? game.objectives : [];
  const progress = getObjectiveProgress(objectives);
  document.querySelector("#objective-progress-label").textContent = `${progress.completed} / ${progress.total} erledigt`;
  document.querySelector("#objective-progress-bar").style.width = `${progress.percent}%`;
  const list = document.querySelector("#objective-list");
  list.replaceChildren();
  objectives.forEach(objective => {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = objective.done === true;
    checkbox.addEventListener("change", () => {
      const currentGame = readGames().find(entry => entry.id === activeGameId);
      const next = toggleObjective(currentGame?.objectives || [], objective.id, checkbox.checked);
      const games = updateGameById(readGames(), activeGameId, { objectives: next, updatedAt: new Date().toISOString() });
      if (!writeJson("gamer-place-demo-games", games)) { checkbox.checked = !checkbox.checked; showAppMessage("Zielstatus konnte nicht gespeichert werden.", "error"); return; }
      if (checkbox.checked && !objective.done) { recordHistory({ type: "objective-completed", title: `Spielziel erledigt: ${objective.text}`, gameId: activeGameId, dedupeKey: `objective:${activeGameId}:${objective.id}` }); awardExperience(25, `objective:${activeGameId}:${objective.id}`); }
      renderObjectives(games.find(entry => entry.id === activeGameId));
      renderGames();
      renderHistory();
    });
    const title = document.createElement("span");
    title.textContent = objective.text;
    if (objective.done) title.className = "is-complete";
    label.append(checkbox, title);
    item.append(label);
    list.append(item);
  });
  document.querySelector("#objective-empty").hidden = objectives.length > 0;
}

function renderAchievements(game) {
  const achievements = Array.isArray(game.achievements) ? game.achievements : [];
  const progress = getAchievementProgress(achievements);
  document.querySelector("#achievement-progress-label").textContent = `${progress.unlocked} / ${progress.total} freigeschaltet`;
  document.querySelector("#achievement-progress-bar").style.width = `${progress.percent}%`;
  document.querySelector("#achievement-score-label").textContent = `${progress.unlockedGamerscore} / ${progress.gamerscore} Gamerscore`;
  const list = document.querySelector("#achievement-list");
  list.replaceChildren();
  achievements.forEach(achievement => {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = achievement.unlocked === true;
    checkbox.addEventListener("change", () => {
      const currentGame = readGames().find(entry => entry.id === activeGameId);
      const next = toggleAchievement(currentGame?.achievements || [], achievement.id, checkbox.checked);
      const games = updateGameById(readGames(), activeGameId, { achievements: next, updatedAt: new Date().toISOString() });
      if (!writeJson("gamer-place-demo-games", games)) { checkbox.checked = !checkbox.checked; showAppMessage("Erfolgsstatus konnte nicht gespeichert werden.", "error"); return; }
      if (checkbox.checked && !achievement.unlocked) { recordHistory({ type: "achievement-unlocked", title: `Erfolg freigeschaltet: ${achievement.name}`, details: `${achievement.gamerscore} Gamerscore · manuell bestätigt`, gameId: activeGameId, dedupeKey: `achievement:${activeGameId}:${achievement.id}` }); awardExperience(100, `achievement:${activeGameId}:${achievement.id}`); }
      renderAchievements(games.find(entry => entry.id === activeGameId));
      renderGames();
    });
    const title = document.createElement("span");
    title.textContent = `${achievement.name} · ${achievement.gamerscore} G`;
    if (achievement.unlocked) title.className = "is-complete";
    label.append(checkbox, title);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "achievement-remove-button";
    remove.textContent = "Entfernen";
    remove.setAttribute("aria-label", `${achievement.name} aus der Erfolgs-Liste entfernen`);
    remove.addEventListener("click", () => {
      if (!window.confirm(`„${achievement.name}“ wirklich entfernen?`)) return;
      const currentGame = readGames().find(entry => entry.id === activeGameId);
      const next = removeAchievementById(currentGame?.achievements || [], achievement.id);
      const games = updateGameById(readGames(), activeGameId, { achievements: next, updatedAt: new Date().toISOString() });
      if (!writeJson("gamer-place-demo-games", games)) { showAppMessage("Erfolg konnte nicht entfernt werden.", "error"); return; }
      renderAchievements(games.find(entry => entry.id === activeGameId));
      renderGames();
    });
    item.append(label, remove);
    list.append(item);
  });
  document.querySelector("#achievement-empty").hidden = achievements.length > 0;
}

function closeGameHub() {
  document.querySelector("#game-modal").hidden = true;
  activeGameId = null;
}

function initGameHub() {
  document.querySelector("#close-game-modal").addEventListener("click", closeGameHub);
  document.querySelector("#cancel-game-modal").addEventListener("click", closeGameHub);
  document.querySelector("#game-modal").addEventListener("click", event => {
    if (event.target.id === "game-modal") closeGameHub();
  });
  const addObjectiveFromInput = () => {
    if (!activeGameId) return;
    const input = document.querySelector("#new-objective");
    const game = readGames().find(item => item.id === activeGameId);
    const result = addObjective(game?.objectives || [], input.value);
    if (!result.added) { showAppMessage(result.reason === "duplicate" ? "Dieses Ziel gibt es bereits." : "Bitte gib ein Ziel mit maximal 120 Zeichen ein.", "error"); return; }
    const games = updateGameById(readGames(), activeGameId, { objectives: result.objectives, updatedAt: new Date().toISOString() });
    if (!writeJson("gamer-place-demo-games", games)) { showAppMessage("Ziel konnte nicht gespeichert werden.", "error"); return; }
    input.value = "";
    renderObjectives(games.find(item => item.id === activeGameId));
    renderGames();
  };
  document.querySelector("#objective-add-button").addEventListener("click", addObjectiveFromInput);
  document.querySelector("#new-objective").addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); addObjectiveFromInput(); }
  });
  const addAchievementFromInput = () => {
    if (!activeGameId) return;
    const input = document.querySelector("#new-achievement");
    const scoreInput = document.querySelector("#new-achievement-score");
    const game = readGames().find(item => item.id === activeGameId);
    const result = addAchievement(game?.achievements || [], input.value, scoreInput.value);
    if (!result.added) { showAppMessage(result.reason === "duplicate" ? "Diesen Erfolg gibt es bereits." : "Bitte gib einen Namen und einen Gamerscore zwischen 0 und 1000 ein.", "error"); return; }
    const games = updateGameById(readGames(), activeGameId, { achievements: result.achievements, updatedAt: new Date().toISOString() });
    if (!writeJson("gamer-place-demo-games", games)) { showAppMessage("Erfolg konnte nicht gespeichert werden.", "error"); return; }
    input.value = "";
    scoreInput.value = "0";
    renderAchievements(games.find(item => item.id === activeGameId));
    renderGames();
  };
  document.querySelector("#achievement-add-button").addEventListener("click", addAchievementFromInput);
  document.querySelector("#new-achievement").addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); addAchievementFromInput(); }
  });
  document.querySelector("#game-details-form").addEventListener("submit", event => {
    event.preventDefault();
    if (!activeGameId) return;
    const previousGame = readGames().find(entry => entry.id === activeGameId);
    const newProgress = document.querySelector("#game-progress").value;
    const games = updateGameById(readGames(), activeGameId, {
      progress: newProgress,
      notes: document.querySelector("#game-notes").value.trim(),
      updatedAt: new Date().toISOString()
    });
    if (!writeJson("gamer-place-demo-games", games)) {
      showAppMessage("Änderungen konnten nicht gespeichert werden. Bitte prüfe den Gerätespeicher.", "error");
      return;
    }
    if (previousGame?.progress !== newProgress) recordHistory({ type: "game-status", title: `Spielstatus geändert: ${previousGame?.name || "Spiel"}`, details: `Neuer Status: ${newProgress}`, gameId: activeGameId });
    closeGameHub();
    renderGames();
    renderHistory();
  });
}

function initGames() {
  renderGames();
  document.querySelector("#library-search").addEventListener("input", event => renderGames(event.target.value));
  document.querySelector("#library-platform-filter").addEventListener("change", () => renderGames());
  document.querySelector("#library-status-filter").addEventListener("change", () => renderGames());
  document.querySelector("#library-sort").addEventListener("change", () => renderGames());
  document.querySelector("#library-reset-filters").addEventListener("click", () => {
    document.querySelector("#library-search").value = "";
    document.querySelector("#library-platform-filter").value = "";
    document.querySelector("#library-status-filter").value = "";
    renderGames("");
    document.querySelector("#library-search").focus();
  });
  document.querySelector("#add-game-form").addEventListener("submit", event => {
    event.preventDefault();
    const nameInput = document.querySelector("#new-game-name");
    const name = nameInput.value.trim();
    const platform = document.querySelector("#new-game-platform").value;
    const validation = validateGame({ name, platform });
    if (!validation.valid) {
      showAppMessage(validation.message, "error");
      return;
    }
    const currentGames = readGames();
    const candidate = { id: `game-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...validation.value, addedAt: new Date().toISOString() };
    const result = addGame(currentGames, candidate);
    if (!result.added) {
      nameInput.setCustomValidity("");
      showAppMessage("Dieses Spiel ist auf dieser Plattform bereits in deiner Bibliothek.", "error");
      return;
    }
    nameInput.setCustomValidity("");
    if (!writeJson("gamer-place-demo-games", result.games)) {
      showAppMessage("Spiel konnte nicht gespeichert werden. Bitte prüfe den Gerätespeicher.", "error");
      return;
    }
    nameInput.value = "";
    recordHistory({ type: "game-added", title: `Spiel hinzugefügt: ${candidate.name}`, details: `Plattform: ${candidate.platform}`, gameId: candidate.id, dedupeKey: `game-added:${candidate.id}` });
    renderGames();
    renderHistory();
    showAppMessage("Spiel wurde deiner lokalen Bibliothek hinzugefügt.", "success");
  });
  document.querySelector("#new-game-name").addEventListener("input", event => {
    event.target.setCustomValidity("");
    const matches = searchCatalog(event.target.value, 8);
    const datalist = document.querySelector("#game-catalog-options");
    if (datalist) {
      datalist.replaceChildren();
      matches.forEach(game => { const option = document.createElement("option"); option.value = game.name; datalist.append(option); });
    }
    const exact = findCatalogGame(event.target.value);
    const platform = document.querySelector("#new-game-platform");
    if (exact && exact.platforms.includes(platform.value) === false) platform.value = exact.platforms[0];
  });
}

function showAppMessage(message, type = "info") {
  const region = document.querySelector("#app-message");
  region.textContent = message;
  region.dataset.type = type;
  region.hidden = false;
  window.clearTimeout(app.messageTimer);
  app.messageTimer = window.setTimeout(() => { region.hidden = true; }, 4800);
}

function exportLocalBackup() {
  const keys = ["gamer-place-demo-games", "gamer-place-demo-profile", "gamer-place-demo-history", "gamer-place-demo-feedback", "gamer-place-tutorial-complete", "gamer-place-settings", "gamer-place-smart-sync-batch", "gamer-place-cloud-game-id-map", "gamer-place-scan-map-pins", "gamer-place-rank-state"];
  const data = {};
  keys.forEach(key => {
    const raw = readText(key, null);
    if (raw !== null) {
      try { data[key] = JSON.parse(raw); }
      catch { data[key] = raw; }
    }
  });
  const backup = {
    product: "Gamer Place",
    backupVersion: 1,
    appVersion: app.version,
    createdAt: new Date().toISOString(),
    note: "Lokale Demo-Sicherung. Enthält nur die aufgeführten Gamer Place-Daten dieses Browsers.",
    data
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `gamer-place-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showAppMessage("Lokales Backup erstellt. Bewahre die JSON-Datei sicher auf.", "success");
}

const backupKeys = ["gamer-place-demo-games", "gamer-place-demo-profile", "gamer-place-demo-history", "gamer-place-demo-feedback", "gamer-place-tutorial-complete", "gamer-place-settings", "gamer-place-smart-sync-batch", "gamer-place-cloud-game-id-map", "gamer-place-scan-map-pins", "gamer-place-rank-state"];

function validateBackup(backup) {
  if (!backup || typeof backup !== "object" || backup.product !== "Gamer Place" || backup.backupVersion !== 1 || !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) {
    return { valid: false, message: "Diese Datei ist kein unterstütztes Gamer Place-Backup." };
  }
  const data = backup.data;
  if (data["gamer-place-demo-games"] !== undefined && (!Array.isArray(data["gamer-place-demo-games"]) || data["gamer-place-demo-games"].some(game => !game || typeof game !== "object" || typeof game.id !== "string" || typeof game.name !== "string" || typeof game.platform !== "string"))) return { valid: false, message: "Die Spieleliste im Backup ist beschädigt." };
  if (data["gamer-place-demo-profile"] !== undefined && data["gamer-place-demo-profile"] !== null && (!data["gamer-place-demo-profile"] || typeof data["gamer-place-demo-profile"] !== "object" || typeof data["gamer-place-demo-profile"].name !== "string")) return { valid: false, message: "Das Profil im Backup ist ungültig." };
  if (data["gamer-place-rank-state"] !== undefined) {
    const rank = data["gamer-place-rank-state"];
    if (!rank || typeof rank !== "object" || Array.isArray(rank) ||
      !Number.isSafeInteger(rank.xp) || rank.xp < 0 ||
      !Number.isSafeInteger(rank.totalXp) || rank.totalXp < rank.xp ||
      !Number.isSafeInteger(rank.prestige) || rank.prestige < 0 || rank.prestige > 10 ||
      (rank.awardedKeys !== undefined && (!Array.isArray(rank.awardedKeys) ||
        rank.awardedKeys.length > 2000 ||
        rank.awardedKeys.some(key => typeof key !== "string" || key.length > 180)))) {
      return { valid: false, message: "Der Rang- und XP-Stand im Backup ist ungültig." };
    }
  }
  if (data["gamer-place-scan-map-pins"] !== undefined) {
    const pinGroups = data["gamer-place-scan-map-pins"];
    if (!pinGroups || typeof pinGroups !== "object" || Array.isArray(pinGroups) || Object.entries(pinGroups).some(([fingerprint, pins]) =>
      !fingerprint || fingerprint.length > 500 || !Array.isArray(pins) || pins.length > 500 ||
      pins.some(pin => !pin || typeof pin !== "object" || !Number.isFinite(pin.x) || pin.x < 0 || pin.x > 1 ||
        !Number.isFinite(pin.y) || pin.y < 0 || pin.y > 1 || typeof pin.label !== "string" ||
        pin.label.trim().length < 1 || pin.label.length > 80 ||
        (pin.gameId !== undefined && typeof pin.gameId !== "string") ||
        (pin.gameName !== undefined && typeof pin.gameName !== "string"))
    )) return { valid: false, message: "Die Karten-Pins im Backup sind ungültig." };
  }
  if (data["gamer-place-cloud-game-id-map"] !== undefined) {
    const mapping = data["gamer-place-cloud-game-id-map"];
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!mapping || typeof mapping !== "object" || Array.isArray(mapping) || Object.entries(mapping).some(([localId, cloudId]) => !localId || typeof cloudId !== "string" || !uuidPattern.test(cloudId)) || new Set(Object.values(mapping).map(value => String(value).toLowerCase())).size !== Object.keys(mapping).length) {
      return { valid: false, message: "Die Cloud-ID-Zuordnung im Backup ist ungültig." };
    }
  }
  for (const key of ["gamer-place-demo-history", "gamer-place-demo-feedback"]) if (data[key] !== undefined && !Array.isArray(data[key])) return { valid: false, message: "Ein Listenbereich im Backup ist ungültig." };
  if (data["gamer-place-tutorial-complete"] !== undefined && typeof data["gamer-place-tutorial-complete"] !== "string") return { valid: false, message: "Der Tutorial-Status im Backup ist ungültig." };
  if (data["gamer-place-settings"] !== undefined) {
    const settings = data["gamer-place-settings"];
    if (!settings || typeof settings !== "object" || Array.isArray(settings) || !["graphite", "moss", "earth"].includes(settings.theme) || ["reducedMotion", "sounds", "privateProfile"].some(key => settings[key] !== undefined && typeof settings[key] !== "boolean")) return { valid: false, message: "Die Einstellungen im Backup sind ungültig." };
  }
  return { valid: true };
}

async function importLocalBackup(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { showAppMessage("Die Backup-Datei ist größer als 5 MB.", "error"); return; }
  let backup;
  try { backup = JSON.parse(await file.text()); }
  catch { showAppMessage("Die Datei konnte nicht als gültiges JSON gelesen werden.", "error"); return; }
  const validation = validateBackup(backup);
  if (!validation.valid) { showAppMessage(validation.message, "error"); return; }
  if (!window.confirm("Backup wirklich wiederherstellen? Deine aktuellen lokalen Gamer-Place-Daten werden ersetzt. Vorher wird ein Sicherheits-Backup heruntergeladen.")) return;
  exportLocalBackup();
  const previous = new Map();
  try {
    backupKeys.forEach(key => previous.set(key, localStorage.getItem(key)));
    backupKeys.forEach(key => {
      if (Object.prototype.hasOwnProperty.call(backup.data, key)) {
        const value = backup.data[key];
        localStorage.setItem(key, key === "gamer-place-tutorial-complete" ? value : JSON.stringify(value));
      } else localStorage.removeItem(key);
    });
  } catch {
    for (const [key, value] of previous) {
      try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* Best-effort rollback if storage is blocked. */ }
    }
    showAppMessage("Wiederherstellung fehlgeschlagen. Die vorherigen Daten wurden soweit möglich zurückgesetzt.", "error");
    return;
  }
  activeScanBatch = normalizeScanBatch(readJson(scanBatchKey, null));
  renderSyncBatch();
  renderProfile(readProfile());
  renderRank();
  renderGames();
  renderHistory();
  renderSupportTickets();
  applySettings(readSettings());
  showAppMessage("Backup wurde wiederhergestellt.", "success");
}

function readFeedback() {
  const reports = readJson("gamer-place-demo-feedback", []);
  return Array.isArray(reports) ? reports : [];
}

function renderSupportTickets() {
  const list = document.querySelector("#support-ticket-list");
  if (!list) return;
  const reports = readFeedback().slice().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 5);
  list.replaceChildren();
  if (!reports.length) {
    const empty = document.createElement("p");
    empty.className = "support-ticket-empty";
    empty.textContent = "Noch keine Meldungen gespeichert.";
    list.append(empty);
    return;
  }
  reports.forEach(report => {
    const item = document.createElement("article");
    item.className = "support-ticket";
    const heading = document.createElement("div");
    heading.className = "support-ticket-heading";
    const title = document.createElement("strong");
    title.textContent = report.title || "Ohne Titel";
    const status = document.createElement("span");
    status.textContent = report.status || "Lokal gespeichert";
    heading.append(title, status);
    const meta = document.createElement("small");
    const date = report.createdAt ? new Date(report.createdAt).toLocaleString("de-DE") : "Datum unbekannt";
    meta.textContent = [report.type || "Sonstiges", date, report.id ? "ID " + report.id.replace(/^feedback-/, "GP-") : ""].filter(Boolean).join(" · ");
    item.append(heading, meta);
    list.append(item);
  });
}

function closeFeedback() {
  document.querySelector("#feedback-modal").hidden = true;
}

function initFeedback() {
  document.querySelector("#open-feedback").addEventListener("click", () => {
    document.querySelector("#feedback-device").textContent = `Version ${app.version} · ${navigator.userAgent}`;
    document.querySelector("#feedback-modal").hidden = false;
    document.querySelector("#feedback-title-input").focus();
  });
  document.querySelector("#close-feedback").addEventListener("click", closeFeedback);
  document.querySelector("#cancel-feedback").addEventListener("click", closeFeedback);
  renderSupportTickets();
  document.querySelector("#feedback-modal").addEventListener("click", event => {
    if (event.target.id === "feedback-modal") closeFeedback();
  });
  document.querySelector("#feedback-form").addEventListener("submit", event => {
    event.preventDefault();
    const title = document.querySelector("#feedback-title-input").value.trim();
    const description = document.querySelector("#feedback-description").value.trim();
    if (!title || !description) {
      showAppMessage("Bitte gib einen Titel und eine Beschreibung ein.", "error");
      return;
    }
    const reports = readFeedback();
    reports.push({
      id: `feedback-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: document.querySelector("#feedback-type").value,
      title,
      description,
      appVersion: app.version,
      device: navigator.userAgent,
      createdAt: new Date().toISOString(),
      status: "Lokal gespeichert"
    });
    try {
      if (!writeJson("gamer-place-demo-feedback", reports)) throw new Error("Lokaler Speicher nicht verfügbar");
      document.querySelector("#feedback-form").reset();
      closeFeedback();
      renderSupportTickets();
      showAppMessage("Deine Meldung wurde auf diesem Gerät gespeichert. Noch nicht an einen Server gesendet.", "success");
    } catch {
      showAppMessage("Die Meldung konnte nicht gespeichert werden. Möglicherweise ist der lokale Speicher voll.", "error");
    }
  });
}

function captureRuntimeDiagnostics() {
  const addError = (kind, message, source = "", line = 0, column = 0) => {
    app.runtimeErrors.push({
      kind,
      message: String(message || "Unbekannter Fehler").slice(0, 500),
      source: String(source || "").split("?")[0].slice(-180),
      line: Number(line) || 0,
      column: Number(column) || 0,
      at: new Date().toISOString()
    });
    if (app.runtimeErrors.length > 40) app.runtimeErrors.shift();
  };
  window.addEventListener("error", event => {
    addError("JavaScript", event.message, event.filename, event.lineno, event.colno);
  });
  window.addEventListener("unhandledrejection", event => {
    const reason = event.reason;
    addError("Promise", reason instanceof Error ? reason.message : String(reason || "Unbekannter Promise-Fehler"));
  });
}

function runDiagnosticsChecks() {
  const checks = [];
  const check = (name, passed, detail) => checks.push({ name, status: passed ? "OK" : "PRÜFEN", detail });
  const requiredElements = ["#library-list", "#add-game-form", "#profile-form", "#game-details-form", "#feedback-form", "#diagnostics-summary", "#tutorial-modal"];
  const missing = requiredElements.filter(selector => !document.querySelector(selector));
  check("Kern-Oberfläche", missing.length === 0, missing.length ? `Fehlende Elemente: ${missing.join(", ")}` : "Alle wichtigen Oberflächenelemente vorhanden");
  const probeKey = "__gamer_place_diagnostic_probe__";
  const storageWritable = writeText(probeKey, "ok") && readText(probeKey, "") === "ok";
  check("Lokaler Speicher", storageWritable, storageWritable ? "Lesen und Schreiben möglich" : "Speicherzugriff fehlgeschlagen oder blockiert");
  const gamesRaw = readJson("gamer-place-demo-games", []);
  const gamesValid = Array.isArray(gamesRaw);
  check("Bibliotheksdaten", gamesValid, gamesValid ? "Datenformat lesbar" : "Gespeicherte Spieldaten sind beschädigt oder ungültig");
  const profileRaw = readJson(app.profileKey, null);
  const profileValid = profileRaw === null || Boolean(profileRaw && typeof profileRaw === "object" && typeof profileRaw.name === "string");
  check("Profildaten", profileValid, profileValid ? "Datenformat lesbar" : "Gespeicherte Profildaten sind beschädigt oder ungültig");
  check("JavaScript-Laufzeit", app.runtimeErrors.length === 0, app.runtimeErrors.length ? `${app.runtimeErrors.length} Fehler seit dem Laden erfasst` : "Keine erfassten Laufzeitfehler seit dem Laden");
  check("Netzwerk", navigator.onLine, navigator.onLine ? "Browser meldet eine Online-Verbindung" : "Browser meldet Offline-Status");
  return checks;
}

function collectDiagnostics() {
  const storage = [];
  let storageAvailable = true;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      const value = localStorage.getItem(key) || "";
      storage.push({ key, characters: value.length });
    }
  } catch {
    storageAvailable = false;
  }
  const games = readGames();
  const reports = readFeedback();
  const serviceWorkerSupported = "serviceWorker" in navigator;
  return {
    product: "Gamer Place",
    reportVersion: 1,
    appVersion: app.version,
    createdAt: new Date().toISOString(),
    environment: {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform || "Nicht verfügbar",
      online: navigator.onLine,
      screen: { width: screen.width, height: screen.height, pixelRatio: window.devicePixelRatio || 1 },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    },
    capabilities: {
      localStorage: storageAvailable,
      serviceWorkerSupported,
      serviceWorker: app.offlineSupport || { supported: serviceWorkerSupported, registered: false, status: "Prüfung läuft oder nicht verfügbar" }
    },
    healthChecks: runDiagnosticsChecks(),
    localDemo: {
      gameCount: games.length,
      feedbackReportCount: reports.length,
      storageKeys: storage
    },
    implementedModules: {
      profileDemo: Boolean(readJson(app.profileKey, null)),
      personalGameLibrary: true,
      personalGameHub: true,
      feedbackForm: true,
      realAuthentication: false,
      cloudSync: false,
      xboxSync: false,
      screenshotVideoScanner: false,
      rewardsBackend: false,
      communityBackend: false,
      liveGameMaps: false
    },
    runtimeErrors: [...app.runtimeErrors]
  };
}

function renderDiagnostics() {
  const report = collectDiagnostics();
  const checks = report.healthChecks || [];
  const summary = [
    ["App-Version", report.appVersion],
    ["Verbindung", report.environment.online ? "Online" : "Offline"],
    ["Bildschirm", `${report.environment.screen.width} × ${report.environment.screen.height}`],
    ["Bibliothek", `${report.localDemo.gameCount} Spiele`],
    ["Feedback", `${report.localDemo.feedbackReportCount} lokale Meldungen`],
    ["Erfasste Fehler", String(report.runtimeErrors.length)],
    ["Systemprüfungen", `${checks.filter(item => item.status === "OK").length}/${checks.length} OK`]
  ];
  const grid = document.querySelector("#diagnostics-summary");
  grid.replaceChildren();
  summary.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "diagnostic-stat";
    const title = document.createElement("span");
    title.textContent = label;
    const data = document.createElement("strong");
    data.textContent = value;
    item.append(title, data);
    grid.append(item);
  });
  const details = document.createElement("div");
  details.className = "diagnostic-check-list";
  checks.forEach(result => {
    const line = document.createElement("div");
    line.className = "diagnostic-check";
    const name = document.createElement("strong");
    name.textContent = result.name;
    const status = document.createElement("span");
    status.textContent = result.status;
    status.dataset.status = result.status;
    const detail = document.createElement("small");
    detail.textContent = result.detail;
    line.append(name, status, detail);
    details.append(line);
  });
  grid.append(details);
}

function closeDiagnostics() {
  document.querySelector("#diagnostics-modal").hidden = true;
}

function initDiagnostics() {
  document.querySelector("#open-diagnostics").addEventListener("click", () => {
    renderDiagnostics();
    document.querySelector("#diagnostics-modal").hidden = false;
    document.querySelector("#close-diagnostics").focus();
  });
  document.querySelector("#close-diagnostics").addEventListener("click", closeDiagnostics);
  document.querySelector("#refresh-diagnostics").addEventListener("click", renderDiagnostics);
  document.querySelector("#diagnostics-modal").addEventListener("click", event => {
    if (event.target.id === "diagnostics-modal") closeDiagnostics();
  });
  document.querySelector("#export-diagnostics").addEventListener("click", () => {
    const report = collectDiagnostics();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gamer-place-diagnose-v${app.version}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showAppMessage("Diagnosebericht erstellt. Du kannst die JSON-Datei hier im Chat anhängen.", "success");
  });
}

async function registerOfflineSupport() {
  if (!("serviceWorker" in navigator)) return { supported: false, registered: false };
  if (!/^https?:$/.test(window.location.protocol)) return { supported: true, registered: false, reason: "Service Worker benötigt HTTP oder HTTPS." };
  try {
    const registration = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
    return { supported: true, registered: true, scope: registration.scope };
  } catch (error) {
    app.runtimeErrors.push({ kind: "Service Worker", message: String(error?.message || error).slice(0, 500), source: "sw.js", line: 0, column: 0, at: new Date().toISOString() });
    return { supported: true, registered: false, reason: String(error?.message || error).slice(0, 240) };
  }
}

function finishStartupScreen() {
  const splash = document.querySelector("#app-splash");
  if (!splash) return;
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 80 : 1050;
  window.setTimeout(() => {
    splash.classList.add("is-leaving");
    window.setTimeout(() => splash.remove(), 600);
  }, delay);
}

const settingsKey = "gamer-place-settings";
const defaultSettings = { theme: "graphite", reducedMotion: false, sounds: false, privateProfile: true };

function readSettings() {
  const saved = readJson(settingsKey, {});
  return { ...defaultSettings, ...(saved && typeof saved === "object" ? saved : {}) };
}

function applySettings(settings) {
  const safeTheme = ["graphite", "moss", "earth"].includes(settings.theme) ? settings.theme : "graphite";
  document.documentElement.dataset.theme = safeTheme;
  document.documentElement.classList.toggle("user-reduced-motion", settings.reducedMotion === true);
  const theme = document.querySelector("#setting-theme");
  const motion = document.querySelector("#setting-reduced-motion");
  const sounds = document.querySelector("#setting-sounds");
  const privacy = document.querySelector("#setting-private-profile");
  if (theme) theme.value = safeTheme;
  if (motion) motion.checked = settings.reducedMotion === true;
  if (sounds) sounds.checked = settings.sounds === true;
  if (privacy) privacy.checked = settings.privateProfile !== false;
}

async function createLocalCloudPreview() {
  const button = document.querySelector("#settings-cloud-preview");
  const status = document.querySelector("#cloud-preview-status");
  if (!button || !status) return;
  button.disabled = true;
  status.textContent = "Anmeldung wird geprüft …";
  try {
    const user = await getAuthenticatedUser();
    if (!user?.id) {
      status.textContent = "Bitte melde dich zuerst über „Anmelden“ an. Es wurden keine Cloud-IDs angelegt.";
      return;
    }
    const result = prepareLocalCloudPreview({
      userId: user.id,
      profile: readProfile(),
      games: readGames(),
      history: readHistory(),
      rank: readRankState()
    }, globalThis.localStorage);
    if (!result.valid) {
      status.textContent = "Vorschau nicht möglich: " + result.errors.join(" ");
      return;
    }
    const preview = result.preview;
    const counts = [
      `Profil: ${preview.player_profiles.length}`,
      `Games: ${preview.user_games.length}`,
      `Fortschritte: ${preview.game_progress.length}`,
      `Chronik: ${preview.game_history.length}`
    ];
    const warnings = result.warnings.length ? " Hinweise: " + result.warnings.join(" ") : "";
    status.textContent = "Lokale Vorschau erstellt · " + counts.join(" · ") +
      `. Neue Spielzuordnungen: ${result.mapping.added}.` +
      " Nichts wurde hochgeladen oder in Supabase geändert." + warnings;
  } catch {
    status.textContent = "Die lokale Vorschau konnte nicht erstellt werden. Deine Spieldaten wurden nicht hochgeladen.";
  } finally {
    button.disabled = false;
  }
}

function initSettings() {
  const settings = readSettings();
  applySettings(settings);
  const save = patch => {
    const next = { ...readSettings(), ...patch };
    if (!writeJson(settingsKey, next)) {
      showAppMessage("Einstellung konnte nicht gespeichert werden. Prüfe den Gerätespeicher.", "error");
      applySettings(readSettings());
      return;
    }
    applySettings(next);
    const status = document.querySelector("#settings-status");
    if (status) status.textContent = "Einstellungen gespeichert · nur auf diesem Gerät.";
  };
  document.querySelector("#setting-theme").addEventListener("change", event => save({ theme: event.target.value }));
  document.querySelector("#setting-reduced-motion").addEventListener("change", event => save({ reducedMotion: event.target.checked }));
  document.querySelector("#setting-sounds").addEventListener("change", event => save({ sounds: event.target.checked }));
  document.querySelector("#setting-private-profile").addEventListener("change", event => save({ privateProfile: event.target.checked }));
  document.querySelector("#settings-open-profile").addEventListener("click", openProfile);
  document.querySelector("#settings-export-backup").addEventListener("click", exportLocalBackup);
  document.querySelector("#settings-cloud-preview")?.addEventListener("click", createLocalCloudPreview);
  document.querySelector("#settings-import-backup").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    event.target.value = "";
    await importLocalBackup(file);
  });
  document.addEventListener("click", event => {
    if (!readSettings().sounds || !event.target.closest("button")) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 620;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.075);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.08);
      oscillator.onended = () => context.close();
    } catch { /* Audio is optional; the app remains usable without it. */ }
  });
}

const scanBatchKey = "gamer-place-smart-sync-batch";
let activeScanBatch = normalizeScanBatch(readJson(scanBatchKey, null));

function renderSyncBatch() {
  const list = document.querySelector("#sync-file-list");
  const summary = document.querySelector("#sync-summary");
  if (!list || !summary) return;
  if (!writeJson(scanBatchKey, activeScanBatch)) showAppMessage("Smart-Sync-Liste konnte nicht lokal gespeichert werden.", "error");
  const stats = getScanBatchSummary(activeScanBatch);
  summary.textContent = stats.total ? `${stats.total} Dateien vorgemerkt · ${stats.pending} warten auf Analyse` : "Noch keine Dateien vorgemerkt.";
  list.replaceChildren();
  activeScanBatch.items.forEach(item => {
    const row = document.createElement("div");
    row.className = "sync-file-row";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const meta = document.createElement("small");
    meta.textContent = `${item.type} · ${(item.size / 1024 / 1024).toFixed(2)} MB · vorgemerkt`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "sync-remove";
    remove.textContent = "Entfernen";
    remove.setAttribute("aria-label", `${item.name} aus dem Batch entfernen`);
    remove.addEventListener("click", () => { activeScanBatch = removeScanItem(activeScanBatch, item.id); renderSyncBatch(); });
    row.append(name, meta, remove);
    list.append(row);
  });
}

function initSmartSync() {
  const picker = document.querySelector("#sync-files");
  const clear = document.querySelector("#sync-clear");
  if (!picker) return;
  picker.addEventListener("change", () => {
    const result = addScanFiles(activeScanBatch, picker.files);
    activeScanBatch = result.batch;
    renderSyncBatch();
    if (result.rejected.length) showAppMessage(`${result.added} hinzugefügt, ${result.rejected.length} abgewiesen.`, result.added ? "success" : "error");
    else if (result.added) showAppMessage(`${result.added} Datei(en) für Smart Sync vorgemerkt.`, "success");
    picker.value = "";
  });
  clear?.addEventListener("click", () => {
    if (!activeScanBatch.items.length) return;
    activeScanBatch = clearScanBatch(activeScanBatch);
    renderSyncBatch();
    showAppMessage("Smart-Sync-Batch geleert.", "success");
  });
  renderSyncBatch();
}

function initAssistant() {
  const panel = document.querySelector("#assistant-panel");
  const launcher = document.querySelector("#assistant-launcher");
  const close = document.querySelector("#assistant-close");
  const form = document.querySelector("#assistant-form");
  const input = document.querySelector("#assistant-input");
  const messages = document.querySelector("#assistant-messages");
  if (!panel || !launcher || !form || !input || !messages) return;
  const setOpen = open => {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else launcher.focus();
  };
  launcher.addEventListener("click", () => setOpen(panel.hidden));
  close?.addEventListener("click", () => setOpen(false));
  const appendMessage = (content, role) => {
    const item = document.createElement("article");
    item.className = `assistant-message ${role === "user" ? "assistant-message-user" : "assistant-message-bot"}`;
    item.textContent = content;
    messages.append(item);
    messages.scrollTop = messages.scrollHeight;
  };
  let sending = false;
  const send = async value => {
    const message = String(value || "").trim();
    if (!message || sending) return;
    appendMessage(message, "user");
    input.value = "";
    const user = await getAuthenticatedUser();
    if (!user) {
      appendMessage("Bitte melde dich zuerst mit deinem Gamer-Place-Konto an. Die echte KI ist nur für angemeldete Nutzer verfügbar.", "bot");
      return;
    }
    const rank = getRankProgress(readRankState());
    const context = buildAssistantContext({ profile: readProfile(), games: readGames(), rank, history: readHistory() });
    sending = true;
    const submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    appendMessage("Ich denke nach …", "bot");
    const pending = messages.lastElementChild;
    try {
      const result = await askGamingAssistant({ message, context });
      if (pending?.isConnected) pending.remove();
      if (result.error) {
        const messagesByError = {
          ai_not_configured: "Die KI-Verbindung ist noch nicht aktiviert. Der geschützte Server muss zuerst eingerichtet werden.",
          ai_rate_limited: "Die KI ist gerade ausgelastet. Bitte versuche es gleich noch einmal.",
          ai_unavailable: "Die KI ist gerade nicht erreichbar. Bitte versuche es später erneut.",
          unauthorized: "Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an."
        };
        appendMessage(messagesByError[result.error] || "Die Anfrage konnte nicht beantwortet werden. Bitte prüfe die Serververbindung.", "bot");
      } else appendMessage(result.answer, "bot");
    } catch {
      if (pending?.isConnected) pending.remove();
      appendMessage("Die KI-Verbindung konnte nicht hergestellt werden. Bitte prüfe deine Internetverbindung und melde dich erneut an.", "bot");
    } finally {
      sending = false;
      if (submit) submit.disabled = false;
      input.focus();
    }
  };
  form.addEventListener("submit", event => { event.preventDefault(); void send(input.value); });
  document.querySelectorAll("[data-assistant-prompt]").forEach(button => button.addEventListener("click", () => { void send(button.dataset.assistantPrompt); }));
}

function init() {
  finishStartupScreen();
  captureRuntimeDiagnostics();
  document.documentElement.dataset.appVersion = app.version;
  document.querySelector("#app-version").textContent = `v${app.version}`;
  initNavigation();
  initAuthUI();
  initSettings();
  initProfile();
  initRank();
  initAssistant();
  initGames();
  initGameHub();
  initHistory();
  initSmartSync();
  initFeedback();
  document.querySelector("#export-backup")?.addEventListener("click", exportLocalBackup);
  document.querySelector("#support-export-backup")?.addEventListener("click", exportLocalBackup);
  document.querySelector("#support-open-feedback")?.addEventListener("click", () => document.querySelector("#open-feedback")?.click());
  document.querySelector("#support-open-diagnostics")?.addEventListener("click", () => document.querySelector("#open-diagnostics")?.click());
  initDiagnostics();
  registerOfflineSupport().then(result => {
    app.offlineSupport = result;
    if (!result.registered && result.reason) showAppMessage(`Offline-Funktion konnte nicht aktiviert werden: ${result.reason}`, "error");
  });
  ["#start-setup", "#reopen-tutorial", "#bottom-tutorial"].forEach(selector => {
    document.querySelector(selector)?.addEventListener("click", openTutorial);
  });
  document.querySelector("#close-tutorial").addEventListener("click", closeTutorial);
  document.querySelector("#tutorial-skip").addEventListener("click", closeTutorial);
  document.querySelector("#tutorial-next").addEventListener("click", () => {
    if (app.tutorialStep < tutorialSteps.length - 1) {
      app.tutorialStep += 1;
      renderTutorialStep();
    } else closeTutorial();
  });
  document.querySelector("#tutorial-modal").addEventListener("click", event => {
    if (event.target.id === "tutorial-modal") closeTutorial();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !document.querySelector("#tutorial-modal").hidden) closeTutorial();
    if (event.key === "Escape" && !document.querySelector("#profile-modal").hidden) closeProfile();
    if (event.key === "Escape" && !document.querySelector("#game-modal").hidden) closeGameHub();
    if (event.key === "Escape" && !document.querySelector("#feedback-modal").hidden) closeFeedback();
    if (event.key === "Escape" && !document.querySelector("#diagnostics-modal").hidden) closeDiagnostics();

    if (event.key !== "Tab") return;
    const dialog = [...document.querySelectorAll(".modal-backdrop:not([hidden]) [role='dialog']")].at(-1);
    if (!dialog) return;
    const focusable = [...dialog.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")]
      .filter(node => !node.hidden && node.getClientRects().length > 0);
    if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });
  if (!readText(app.tutorialKey, "")) openTutorial();
}

init();