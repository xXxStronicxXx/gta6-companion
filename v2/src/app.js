const app = {
  version: "2.0.0",
  storageKey: "kyren361-companion-v2",
  state: { progress: 0 }
};

function loadState() {
  try {
    const saved = localStorage.getItem(app.storageKey);
    if (!saved) return;
    const parsed = JSON.parse(saved);
    if (Number.isFinite(parsed.progress)) app.state.progress = Math.min(100, Math.max(0, parsed.progress));
  } catch (error) {
    console.warn("KYREN361: lokaler Spielstand konnte nicht gelesen werden.", error);
  }
}

function renderProgress() {
  const value = app.state.progress;
  const number = document.querySelector("#overall");
  const bar = document.querySelector("#overall-bar");
  const note = document.querySelector("#overall-note");
  if (number) number.innerHTML = `${value}<span>%</span>`;
  if (bar) bar.style.width = `${value}%`;
  if (note) note.textContent = value === 0 ? "Deine Reise beginnt hier." : "Dein gespeicherter Fortschritt.";
}

function init() {
  loadState();
  renderProgress();
  document.documentElement.dataset.appVersion = app.version;
}

init();