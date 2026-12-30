const PINS_KEY = "gamer-place-scan-map-pins";

function readPins() {
  try {
    const value = JSON.parse(localStorage.getItem(PINS_KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

export function initScanMap(picker) {
  const workbench = document.querySelector("#sync-map-workbench");
  const stage = document.querySelector("#sync-map-stage");
  const image = document.querySelector("#sync-map-image");
  const markerLayer = document.querySelector("#sync-map-pins");
  const pinList = document.querySelector("#sync-map-pin-list");
  const ocrLabel = document.querySelector("#sync-ocr-pin-label");
  const gameSelect = document.querySelector("#sync-map-game");
  if (!picker || !workbench || !stage || !image || !markerLayer || !pinList) return;
  let activeFingerprint = "";
  let objectUrl = "";

  function refreshGameOptions() {
    if (!gameSelect) return;
    const selected = gameSelect.value;
    let games = [];
    try { const saved = JSON.parse(localStorage.getItem("gamer-place-demo-games") || "[]"); games = Array.isArray(saved) ? saved : []; } catch { games = []; }
    gameSelect.replaceChildren(new Option("Kein Spiel zugeordnet", ""));
    games.forEach(game => { if (game && typeof game.id === "string" && typeof game.name === "string") gameSelect.add(new Option(game.name, game.id)); });
    if (games.some(game => game?.id === selected)) gameSelect.value = selected;
  }

  gameSelect?.addEventListener("focus", refreshGameOptions);
  window.addEventListener("focus", refreshGameOptions);

  function renderPins() {
    const allPins = readPins();
    const pins = Array.isArray(allPins[activeFingerprint]) ? allPins[activeFingerprint].filter(pin =>
      pin && typeof pin === "object" && Number.isFinite(pin.x) && pin.x >= 0 && pin.x <= 1 &&
      Number.isFinite(pin.y) && pin.y >= 0 && pin.y <= 1 && typeof pin.label === "string"
    ).slice(0, 500) : [];
    markerLayer.replaceChildren();
    pinList.replaceChildren();
    pins.forEach((pin, index) => {
      const marker = document.createElement("span");
      marker.className = "sync-map-marker";
      marker.style.left = (pin.x * 100) + "%";
      marker.style.top = (pin.y * 100) + "%";
      marker.textContent = String(index + 1);
      markerLayer.append(marker);
      const row = document.createElement("div");
      row.className = "sync-map-pin-row";
      const label = document.createElement("span");
      label.textContent = (index + 1) + ". " + pin.label + (pin.gameName ? " · " + pin.gameName : "");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Entfernen";
      remove.addEventListener("click", () => {
        const latest = readPins();
        const currentPins = Array.isArray(latest[activeFingerprint]) ? latest[activeFingerprint] : [];
        latest[activeFingerprint] = currentPins.filter((_, i) => i !== index);
        try {
          localStorage.setItem(PINS_KEY, JSON.stringify(latest));
          renderPins();
        } catch {
          window.alert("Der Karten-Pin konnte nicht entfernt werden. Der Gerätespeicher ist möglicherweise voll.");
        }
      });
      row.append(label, remove);
      pinList.append(row);
    });
  }

  picker.addEventListener("change", () => {
    const file = Array.from(picker.files || []).reverse().find(item => item.type.startsWith("image/"));
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    activeFingerprint = [file.name, file.size, file.type, file.lastModified || 0].join(":").toLowerCase();
    image.src = objectUrl;
    workbench.hidden = false;
    refreshGameOptions();
    renderPins();
  });

  stage.addEventListener("click", event => {
    if (!activeFingerprint) return;
    const bounds = image.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    const suggestedLabel = ocrLabel?.value.trim() || "";
    const label = window.prompt("Wie heißt dieser Fundort oder Sammelpunkt?", suggestedLabel);
    if (!label || !label.trim()) return;
    const allPins = readPins();
    const pins = Array.isArray(allPins[activeFingerprint]) ? allPins[activeFingerprint].filter(pin =>
      pin && typeof pin === "object" && Number.isFinite(pin.x) && pin.x >= 0 && pin.x <= 1 &&
      Number.isFinite(pin.y) && pin.y >= 0 && pin.y <= 1 && typeof pin.label === "string"
    ).slice(0, 500) : [];
    if (pins.length >= 500) { window.alert("Für dieses Bild sind maximal 500 Karten-Pins möglich."); return; }
    const gameId = gameSelect?.value || "";
    const gameName = gameSelect?.selectedOptions?.[0]?.textContent || "";
    allPins[activeFingerprint] = [...pins, { x, y, label: label.trim().slice(0, 80), gameId, gameName: gameId ? gameName : "", createdAt: new Date().toISOString() }];
    try { localStorage.setItem(PINS_KEY, JSON.stringify(allPins)); if (ocrLabel) ocrLabel.value = ""; renderPins(); }
    catch { window.alert("Der Karten-Pin konnte nicht gespeichert werden. Der Gerätespeicher ist möglicherweise voll."); }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const picker = document.querySelector("#sync-files");
  initScanMap(picker);
  const camera = document.querySelector("#sync-camera-input");
  camera?.addEventListener("change", () => {
    if (!camera.files?.length || !picker) return;
    const transfer = new DataTransfer();
    Array.from(camera.files).forEach(file => transfer.items.add(file));
    picker.files = transfer.files;
    picker.dispatchEvent(new Event("change", { bubbles: true }));
    camera.value = "";
  });
});
