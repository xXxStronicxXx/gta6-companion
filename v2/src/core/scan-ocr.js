let workerPromise = null;

async function getOcrWorker(onProgress) {
  if (!workerPromise) {
    workerPromise = import("https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.esm.min.js")
      .then(module => module.createWorker("eng+deu", 1, { logger: message => onProgress?.(message) }))
      .catch(error => { workerPromise = null; throw error; });
  }
  return workerPromise;
}

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#sync-ocr-start");
  const image = document.querySelector("#sync-map-image");
  const output = document.querySelector("#sync-ocr-output");
  const status = document.querySelector("#sync-ocr-status");
  if (!button || !image || !output || !status) return;

  button.addEventListener("click", async () => {
    if (!image.src || image.closest("[hidden]")) {
      status.textContent = "Bitte zuerst ein Kartenbild auswählen.";
      return;
    }
    button.disabled = true;
    output.textContent = "";
    status.textContent = "OCR wird vorbereitet … Beim ersten Start werden Erkennungsdaten geladen.";
    try {
      const worker = await getOcrWorker(message => {
        if (message.status) status.textContent = "Texterkennung: " + message.status + (Number.isFinite(message.progress) ? " · " + Math.round(message.progress * 100) + "%" : "");
      });
      const result = await worker.recognize(image);
      const text = String(result?.data?.text || "").trim();
      output.textContent = text || "Kein lesbarer Text erkannt. Ein schärferer Screenshot kann helfen.";
      status.textContent = text ? "Texterkennung abgeschlossen. Bitte Ergebnisse selbst prüfen." : "Keine lesbaren Beschriftungen gefunden.";
    } catch (error) {
      status.textContent = "OCR konnte nicht gestartet werden. Bitte Internetverbindung prüfen und erneut versuchen.";
      output.textContent = "";
    } finally {
      button.disabled = false;
    }
  });
});
