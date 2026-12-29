const app = {
  version: "0.1.0",
  storageKey: "gamer-place-foundation",
  tutorialKey: "gamer-place-tutorial-complete",
  profileKey: "gamer-place-demo-profile",
  tutorialStep: 0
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
  return name.trim().split(/\\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "GP";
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

function init() {
  document.documentElement.dataset.appVersion = app.version;
  initNavigation();
  initProfile();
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
  });
  if (!localStorage.getItem(app.tutorialKey)) openTutorial();
}

init();