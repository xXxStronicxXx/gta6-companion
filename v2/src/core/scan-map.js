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
  if (!picker || !workbench || !stage || !image || !markerLayer || !pinList) return;
  let activeFingerprint = "";
  let objectUrl = "";

  function renderPins() {
    const allPins = readPins();
    const pins = allPins[activeFingerprint] || [];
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
      label.textContent = (index + 1) + ". " + pin.label;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Entfernen";
      remove.addEventListener("click", () => {
        const latest = readPins();
        latest[activeFingerprint] = (latest[activeFingerprint] || []).filter((_, i) => i !== index);
        localStorage.setItem(PINS_KEY, JSON.stringify(latest));
        renderPins();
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
    const pins = allPins[activeFingerprint] || [];
    allPins[activeFingerprint] = [...pins, { x, y, label: label.trim().slice(0, 80), createdAt: new Date().toISOString() }];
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
