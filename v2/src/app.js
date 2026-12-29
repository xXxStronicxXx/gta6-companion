const app = {
  version: "0.1.1",
  storageKey: "gamer-place-foundation",
  tutorialKey: "gamer-place-tutorial-complete",
  profileKey: "gamer-place-demo-profile",
  tutorialStep: 0,
  messageTimer: null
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
  localStorage.setItem(app.tutorialKey, "seen");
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
  links.forEach(link => link.addEventListener("click", () => {
    links.forEach(item => {
      item.classList.toggle("active", item.getAttribute("href") === link.getAttribute("href"));
      if (item.classList.contains("nav-link")) {
        if (item.classList.contains("active")) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      }
    });
  }));
}

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem(app.profileKey) || "null");
  } catch {
    return null;
  }
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "GP";
}

function renderProfile(profile) {
  const name = profile?.name || "Dein Profil";
  const mark = profile?.name ? initials(profile.name) : "GP";
  document.querySelectorAll(".profile-chip strong").forEach(node => node.textContent = name);
  document.querySelectorAll(".profile-chip .avatar").forEach(node => node.textContent = mark);
  document.querySelector("#profile-preview-name").textContent = name;
  document.querySelector("#profile-preview-avatar").textContent = mark;
}

function openProfile() {
  const profile = readProfile();
  document.querySelector("#player-name").value = profile?.name || "";
  document.querySelector("#player-bio").value = profile?.bio || "";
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
  document.querySelector("#close-profile").addEventListener("click", closeProfile);
  document.querySelector("#cancel-profile").addEventListener("click", closeProfile);
  document.querySelector("#player-name").addEventListener("input", event => {
    const name = event.target.value.trim() || "Dein Profil";
    document.querySelector("#profile-preview-name").textContent = name;
    document.querySelector("#profile-preview-avatar").textContent = name === "Dein Profil" ? "GP" : initials(name);
  });
  document.querySelector("#profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.querySelector("#player-name").value.trim();
    const bio = document.querySelector("#player-bio").value.trim();
    if (!name) return;
    const saved = { name, bio, updatedAt: new Date().toISOString() };
    localStorage.setItem(app.profileKey, JSON.stringify(saved));
    renderProfile(saved);
    closeProfile();
  });
  document.querySelector("#profile-modal").addEventListener("click", event => {
    if (event.target.id === "profile-modal") closeProfile();
  });
}

function readGames() {
  try {
    const games = JSON.parse(localStorage.getItem("gamer-place-demo-games") || "[]");
    return Array.isArray(games) ? games : [];
  } catch {
    return [];
  }
}

function renderGames() {
  const games = readGames();
  const list = document.querySelector("#library-list");
  document.querySelector("#game-count").textContent = `${games.length} ${games.length === 1 ? "SPIEL" : "SPIELE"}`;
  document.querySelector(".overview-card:nth-child(2) .metric").textContent = String(games.length);
  if (!games.length) {
    list.innerHTML = '<div class="library-empty"><span>▣</span><strong>Deine Bibliothek wartet auf dich.</strong><p>Füge dein erstes Spiel hinzu. Deine Einträge bleiben in dieser Demo lokal auf diesem Gerät.</p></div>';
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
    status.textContent = game.progress || "Nicht begonnen";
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
      const remaining = readGames().filter(item => item.id !== game.id);
      localStorage.setItem("gamer-place-demo-games", JSON.stringify(remaining));
      renderGames();
    });
    card.append(platform, title, status, open, remove);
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
  document.querySelector("#game-modal").hidden = false;
  document.querySelector("#game-progress").focus();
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
  document.querySelector("#game-details-form").addEventListener("submit", event => {
    event.preventDefault();
    if (!activeGameId) return;
    const games = readGames().map(game => game.id === activeGameId ? {
      ...game,
      progress: document.querySelector("#game-progress").value,
      notes: document.querySelector("#game-notes").value.trim(),
      updatedAt: new Date().toISOString()
    } : game);
    localStorage.setItem("gamer-place-demo-games", JSON.stringify(games));
    closeGameHub();
    renderGames();
  });
}

function initGames() {
  renderGames();
  document.querySelector("#add-game-form").addEventListener("submit", event => {
    event.preventDefault();
    const nameInput = document.querySelector("#new-game-name");
    const name = nameInput.value.trim();
    const platform = document.querySelector("#new-game-platform").value;
    if (!name) return;
    const games = readGames();
    if (games.some(game => game.name.toLocaleLowerCase() === name.toLocaleLowerCase() && game.platform === platform)) {
      nameInput.setCustomValidity("");
      showAppMessage("Dieses Spiel ist auf dieser Plattform bereits in deiner Bibliothek.", "error");
      return;
    }
    nameInput.setCustomValidity("");
    games.push({ id: `game-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name, platform, addedAt: new Date().toISOString() });
    localStorage.setItem("gamer-place-demo-games", JSON.stringify(games));
    nameInput.value = "";
    renderGames();
    showAppMessage("Spiel wurde deiner lokalen Bibliothek hinzugefügt.", "success");
  });
  document.querySelector("#new-game-name").addEventListener("input", event => event.target.setCustomValidity(""));
}

function showAppMessage(message, type = "info") {
  const region = document.querySelector("#app-message");
  region.textContent = message;
  region.dataset.type = type;
  region.hidden = false;
  window.clearTimeout(app.messageTimer);
  app.messageTimer = window.setTimeout(() => { region.hidden = true; }, 4800);
}

function readFeedback() {
  try {
    const reports = JSON.parse(localStorage.getItem("gamer-place-demo-feedback") || "[]");
    return Array.isArray(reports) ? reports : [];
  } catch {
    return [];
  }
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
      id: `feedback-${Date.now()}`,
      type: document.querySelector("#feedback-type").value,
      title,
      description,
      appVersion: app.version,
      device: navigator.userAgent,
      createdAt: new Date().toISOString(),
      status: "Lokal gespeichert"
    });
    try {
      localStorage.setItem("gamer-place-demo-feedback", JSON.stringify(reports));
      document.querySelector("#feedback-form").reset();
      closeFeedback();
      showAppMessage("Deine Meldung wurde auf diesem Gerät gespeichert. Noch nicht an einen Server gesendet.", "success");
    } catch {
      showAppMessage("Die Meldung konnte nicht gespeichert werden. Möglicherweise ist der lokale Speicher voll.", "error");
    }
  });
}

function init() {
  document.documentElement.dataset.appVersion = app.version;
  document.querySelector("#app-version").textContent = `v${app.version}`;
  initNavigation();
  initProfile();
  initGames();
  initGameHub();
  initFeedback();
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
  });
  if (!localStorage.getItem(app.tutorialKey)) openTutorial();
}

init();