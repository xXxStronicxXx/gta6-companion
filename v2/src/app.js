const app = {
  version: "0.1.0",
  storageKey: "gamer-place-foundation",
  tutorialKey: "gamer-place-tutorial-complete",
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

function init() {
  document.documentElement.dataset.appVersion = app.version;
  initNavigation();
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
  });
  if (!localStorage.getItem(app.tutorialKey)) openTutorial();
}

init();