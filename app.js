const CORE_BASE_URL = "https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd";
const ACCEPTED_EXTENSIONS = [".mp3", ".mp4", ".m4a"];
const DEFAULT_LANGUAGE = "pl";
const LANGUAGE_STORAGE_KEY = "mp3-speeder-language";

const translations = {
  pl: {
    pageTitle: "MP3 Speeder",
    pageDescription: "Zmień tempo audio w przeglądarce i pobierz plik MP3.",
    eyebrow: "Narzędzie audio w przeglądarce",
    privacyNote: "Żaden plik nie opuszcza tej karty.",
    languageLabel: "Język",
    toolTitle: "Audio",
    statusChoose: "Wybierz plik MP3 lub MP4.",
    dropTitle: "Wybierz MP3 lub MP4",
    dropSubtitle: "Przeciągnij plik tutaj albo otwórz wybieranie pliku.",
    metaFile: "Plik",
    metaSize: "Rozmiar",
    metaOutputLength: "Długość wyjściowa",
    speedLabel: "Prędkość",
    speedHint: "Bez zmiany tonu",
    presetsLabel: "Presety prędkości",
    downloadButton: "Pobierz MP3",
    downloadButtonPreparing: "Przygotowanie...",
    downloadButtonConverting: "Konwertowanie...",
    downloadAgain: "Pobierz ostatni MP3 ponownie",
    progressLabel: "Postęp",
    detailsTitle: "Sesja",
    detailsSource: "Źródło",
    detailsRate: "Tempo",
    detailsExport: "Eksport",
    detailsNote: "Pierwszy eksport pobiera przypięty rdzeń FFmpeg WebAssembly o rozmiarze 32 MB, a potem konwertuje lokalnie.",
    none: "Brak",
    waiting: "Oczekiwanie",
    ready: "Gotowe",
    preparing: "Przygotowanie",
    converting: "Konwertowanie",
    failed: "Nieudane",
    pending: "Oczekiwanie",
    sourceAudio: "Audio {extension}",
    invalidFile: "Użyj pliku MP3, MP4 albo M4A.",
    previewError: "Ta przeglądarka nie może odtworzyć wybranego pliku.",
    exporterUnsupported: "Ta przeglądarka nie może uruchomić eksportu MP3.",
    readyStatus: "Możesz odsłuchać lub wyeksportować plik.",
    preparingEncoder: "Przygotowywanie enkodera...",
    readingSource: "Odczytywanie pliku źródłowego...",
    convertingAudio: "Konwertowanie audio...",
    creatingDownload: "Tworzenie pobrania...",
    created: "Plik MP3 został utworzony.",
    loadingEncoder: "Ładowanie enkodera {transfer}...",
    startingEncoder: "Uruchamianie enkodera...",
    errorBlocked: "Przeglądarka zablokowała enkoder audio.",
    errorLoad: "Nie udało się załadować enkodera. Sprawdź połączenie z siecią.",
    errorConvert: "Nie udało się przekonwertować tego pliku do MP3.",
    errorGeneric: "Eksport MP3 nie powiódł się.",
  },
  en: {
    pageTitle: "MP3 Speeder",
    pageDescription: "Change audio speed in the browser and download an MP3.",
    eyebrow: "Browser-only audio tool",
    privacyNote: "No upload leaves this tab.",
    languageLabel: "Language",
    toolTitle: "Audio",
    statusChoose: "Choose an MP3 or MP4 file.",
    dropTitle: "Select MP3 or MP4",
    dropSubtitle: "Drag a file here or open the picker.",
    metaFile: "File",
    metaSize: "Size",
    metaOutputLength: "Output length",
    speedLabel: "Speed",
    speedHint: "Pitch compensated",
    presetsLabel: "Speed presets",
    downloadButton: "Download MP3",
    downloadButtonPreparing: "Preparing...",
    downloadButtonConverting: "Converting...",
    downloadAgain: "Download last MP3 again",
    progressLabel: "Progress",
    detailsTitle: "Session",
    detailsSource: "Source",
    detailsRate: "Rate",
    detailsExport: "Export",
    detailsNote: "The first export loads a pinned 32 MB FFmpeg WebAssembly core, then converts locally.",
    none: "None",
    waiting: "Waiting",
    ready: "Ready",
    preparing: "Preparing",
    converting: "Converting",
    failed: "Failed",
    pending: "Pending",
    sourceAudio: "{extension} audio",
    invalidFile: "Use an MP3, MP4, or M4A file.",
    previewError: "This browser could not preview the selected file.",
    exporterUnsupported: "This browser cannot run the MP3 exporter.",
    readyStatus: "Ready to preview or export.",
    preparingEncoder: "Preparing encoder...",
    readingSource: "Reading source file...",
    convertingAudio: "Converting audio...",
    creatingDownload: "Creating download...",
    created: "MP3 download created.",
    loadingEncoder: "Loading encoder {transfer}...",
    startingEncoder: "Starting encoder...",
    errorBlocked: "This browser blocked the audio encoder.",
    errorLoad: "The encoder could not be loaded. Check the network connection.",
    errorConvert: "This file could not be converted to MP3.",
    errorGeneric: "The MP3 export failed.",
  },
};

const state = {
  file: null,
  fileUrl: "",
  outputUrl: "",
  speed: 1,
  duration: NaN,
  language: DEFAULT_LANGUAGE,
  statusKey: "statusChoose",
  statusParams: {},
  statusIsError: false,
  exportDetailKey: "waiting",
  exportDetailText: "",
  downloadButtonKey: "downloadButton",
  ffmpeg: null,
  ffmpegLoading: null,
  processing: false,
};

const elements = {
  fileInput: document.querySelector("#fileInput"),
  dropZone: document.querySelector("#dropZone"),
  player: document.querySelector("#player"),
  speedInput: document.querySelector("#speedInput"),
  speedValue: document.querySelector("#speedValue"),
  statusText: document.querySelector("#statusText"),
  fileMeta: document.querySelector("#fileMeta"),
  fileName: document.querySelector("#fileName"),
  fileSize: document.querySelector("#fileSize"),
  outputLength: document.querySelector("#outputLength"),
  downloadButton: document.querySelector("#downloadButton"),
  progressBar: document.querySelector("#progressBar"),
  downloadLink: document.querySelector("#downloadLink"),
  sourceType: document.querySelector("#sourceType"),
  rateDetail: document.querySelector("#rateDetail"),
  exportDetail: document.querySelector("#exportDetail"),
  presetButtons: Array.from(document.querySelectorAll("[data-speed]")),
  languageButtons: Array.from(document.querySelectorAll("[data-language]")),
};

init();

function init() {
  setLanguage(loadLanguage(), { persist: false });
  applyPitchCompensation(elements.player);
  updateSpeed(1);
  updateDownloadState();

  elements.fileInput.addEventListener("change", () => {
    const [file] = elements.fileInput.files || [];
    if (file) {
      loadFile(file);
    }
  });

  elements.dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    elements.dropZone.classList.add("is-dragover");
  });

  elements.dropZone.addEventListener("dragleave", () => {
    elements.dropZone.classList.remove("is-dragover");
  });

  elements.dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    elements.dropZone.classList.remove("is-dragover");
    const [file] = event.dataTransfer.files || [];
    if (file) {
      loadFile(file);
    }
  });

  elements.player.addEventListener("loadedmetadata", () => {
    state.duration = elements.player.duration;
    updateDurationEstimate();
  });

  elements.player.addEventListener("error", () => {
    setStatus("previewError", true);
  });

  elements.speedInput.addEventListener("input", () => {
    updateSpeed(Number(elements.speedInput.value));
  });

  elements.presetButtons.forEach((button) => {
    button.addEventListener("click", () => {
      updateSpeed(Number(button.dataset.speed));
    });
  });

  elements.languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.language);
    });
  });

  elements.downloadButton.addEventListener("click", exportMp3);

  if (!window.Worker || !window.WebAssembly || !window.FFmpegWASM) {
    setStatus("exporterUnsupported", true);
    elements.downloadButton.disabled = true;
  }
}

function loadLanguage() {
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return translations[savedLanguage] ? savedLanguage : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function setLanguage(language, options = {}) {
  const nextLanguage = translations[language] ? language : DEFAULT_LANGUAGE;
  const { persist = true } = options;

  state.language = nextLanguage;
  document.documentElement.lang = nextLanguage;
  document.title = t("pageTitle");
  document.querySelector("meta[name='description']")?.setAttribute("content", t("pageDescription"));

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel));
  });

  elements.languageButtons.forEach((button) => {
    const isActive = button.dataset.language === nextLanguage;
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (persist) {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // Language selection still works for this page load.
    }
  }

  renderStatus();
  renderExportDetail();
  renderDownloadButton();
  updateSourceLabel();
  updateDurationEstimate();
}

function t(key, params = {}) {
  const template = translations[state.language]?.[key] || translations[DEFAULT_LANGUAGE][key] || key;
  return template.replace(/\{(\w+)}/g, (_, name) => params[name] ?? "");
}

function loadFile(file) {
  if (!isAcceptedFile(file)) {
    setStatus("invalidFile", true);
    return;
  }

  clearOutput();

  if (state.fileUrl) {
    URL.revokeObjectURL(state.fileUrl);
  }

  state.file = file;
  state.fileUrl = URL.createObjectURL(file);
  state.duration = NaN;

  elements.player.src = state.fileUrl;
  elements.player.load();
  applyPitchCompensation(elements.player);
  elements.player.playbackRate = state.speed;

  elements.fileMeta.hidden = false;
  elements.fileName.textContent = file.name;
  elements.fileSize.textContent = formatBytes(file.size);
  updateSourceLabel();
  setExportDetail("ready");
  updateDurationEstimate();
  updateDownloadState();
  setProgress(0);
  setStatus("readyStatus");
}

function updateSpeed(speed) {
  state.speed = clamp(roundToStep(speed, 0.05), 0.5, 2);
  elements.speedInput.value = String(state.speed);
  elements.speedValue.value = `${state.speed.toFixed(2)}x`;
  elements.rateDetail.textContent = `${state.speed.toFixed(2)}x`;
  elements.player.playbackRate = state.speed;
  applyPitchCompensation(elements.player);
  updateDurationEstimate();

  elements.presetButtons.forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.speed) === state.speed);
  });
}

async function exportMp3() {
  if (!state.file || state.processing) {
    return;
  }

  state.processing = true;
  clearOutput();
  updateDownloadState();
  setDownloadButton("downloadButtonPreparing");
  setExportDetail("preparing");
  setStatus("preparingEncoder");
  setProgress(2);

  const inputName = `/input${extensionFor(state.file)}`;
  const outputName = "/output.mp3";

  try {
    const ffmpeg = await loadFFmpeg();
    await removeFFmpegFile(ffmpeg, inputName);
    await removeFFmpegFile(ffmpeg, outputName);

    setStatus("readingSource");
    setProgress(48);
    const inputData = new Uint8Array(await state.file.arrayBuffer());
    await ffmpeg.writeFile(inputName, inputData);

    setStatus("convertingAudio");
    setExportDetail("converting");
    setDownloadButton("downloadButtonConverting");

    const filter = buildAtempoFilter(state.speed);
    const args = [
      "-hide_banner",
      "-i",
      inputName,
      "-vn",
      "-filter:a",
      filter,
      "-codec:a",
      "libmp3lame",
      "-q:a",
      "2",
      "-map_metadata",
      "-1",
      outputName,
    ];

    const result = await ffmpeg.exec(args);
    if (result !== 0) {
      throw new Error("FFmpeg could not convert this file.");
    }

    setStatus("creatingDownload");
    setProgress(96);
    const mp3Data = await ffmpeg.readFile(outputName);
    const blob = new Blob([mp3Data], { type: "audio/mpeg" });
    const downloadName = makeDownloadName(state.file.name, state.speed);

    state.outputUrl = URL.createObjectURL(blob);
    elements.downloadLink.href = state.outputUrl;
    elements.downloadLink.download = downloadName;
    elements.downloadLink.hidden = false;

    triggerDownload(state.outputUrl, downloadName);

    setStatus("created");
    setExportDetailText(formatBytes(blob.size));
    setProgress(100);
  } catch (error) {
    console.error(error);
    setStatus(readableErrorKey(error), true);
    setExportDetail("failed");
    setProgress(0);
  } finally {
    const ffmpeg = state.ffmpeg;
    if (ffmpeg) {
      await removeFFmpegFile(ffmpeg, inputName);
      await removeFFmpegFile(ffmpeg, outputName);
    }
    state.processing = false;
    setDownloadButton("downloadButton");
    updateDownloadState();
  }
}

async function loadFFmpeg() {
  if (state.ffmpeg) {
    return state.ffmpeg;
  }

  if (state.ffmpegLoading) {
    return state.ffmpegLoading;
  }

  state.ffmpegLoading = (async () => {
    const { FFmpeg } = window.FFmpegWASM;
    const ffmpeg = new FFmpeg();

    ffmpeg.on("progress", ({ progress }) => {
      const safeProgress = Number.isFinite(progress) ? clamp(progress, 0, 1) : 0;
      setProgress(50 + safeProgress * 44);
    });

    const coreUrl = await fetchAsBlobUrl(
      `${CORE_BASE_URL}/ffmpeg-core.js`,
      "text/javascript",
      ({ received, total }) => {
        setStatus("loadingEncoder", false, { transfer: formatTransfer(received, total) });
        setProgress(5 + transferRatio(received, total) * 5);
      },
    );

    const wasmUrl = await fetchAsBlobUrl(
      `${CORE_BASE_URL}/ffmpeg-core.wasm`,
      "application/wasm",
      ({ received, total }) => {
        setStatus("loadingEncoder", false, { transfer: formatTransfer(received, total) });
        setProgress(10 + transferRatio(received, total) * 35);
      },
    );

    setStatus("startingEncoder");
    setProgress(46);
    await ffmpeg.load({ coreURL: coreUrl, wasmURL: wasmUrl });
    state.ffmpeg = ffmpeg;
    return ffmpeg;
  })();

  try {
    return await state.ffmpegLoading;
  } finally {
    state.ffmpegLoading = null;
  }
}

async function fetchAsBlobUrl(url, mimeType, onProgress) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}`);
  }

  const total = Number(response.headers.get("content-length")) || 0;
  if (!response.body) {
    const buffer = await response.arrayBuffer();
    onProgress({ received: buffer.byteLength, total: buffer.byteLength });
    return URL.createObjectURL(new Blob([buffer], { type: mimeType }));
  }

  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    chunks.push(value);
    received += value.byteLength;
    onProgress({ received, total });
  }

  return URL.createObjectURL(new Blob(chunks, { type: mimeType }));
}

async function removeFFmpegFile(ffmpeg, path) {
  try {
    await ffmpeg.deleteFile(path);
  } catch {
    // Missing files are expected between conversions.
  }
}

function clearOutput() {
  if (state.outputUrl) {
    URL.revokeObjectURL(state.outputUrl);
    state.outputUrl = "";
  }
  elements.downloadLink.hidden = true;
  elements.downloadLink.removeAttribute("href");
  elements.downloadLink.removeAttribute("download");
}

function updateDownloadState() {
  elements.downloadButton.disabled =
    !state.file || state.processing || !window.Worker || !window.WebAssembly || !window.FFmpegWASM;
}

function setStatus(key, isError = false, params = {}) {
  state.statusKey = key;
  state.statusParams = params;
  state.statusIsError = isError;
  renderStatus();
}

function renderStatus() {
  elements.statusText.textContent = t(state.statusKey, state.statusParams);
  elements.statusText.classList.toggle("is-error", state.statusIsError);
}

function setExportDetail(key) {
  state.exportDetailKey = key;
  state.exportDetailText = "";
  renderExportDetail();
}

function setExportDetailText(text) {
  state.exportDetailKey = "";
  state.exportDetailText = text;
  renderExportDetail();
}

function renderExportDetail() {
  elements.exportDetail.textContent = state.exportDetailText || t(state.exportDetailKey);
}

function setDownloadButton(key) {
  state.downloadButtonKey = key;
  renderDownloadButton();
}

function renderDownloadButton() {
  elements.downloadButton.textContent = t(state.downloadButtonKey);
}

function setProgress(value) {
  elements.progressBar.style.width = `${clamp(value, 0, 100)}%`;
}

function updateDurationEstimate() {
  if (!state.file) {
    elements.outputLength.textContent = "-";
    return;
  }

  if (!Number.isFinite(state.duration) || state.duration <= 0) {
    elements.outputLength.textContent = t("pending");
    return;
  }

  elements.outputLength.textContent = formatDuration(state.duration / state.speed);
}

function updateSourceLabel() {
  elements.sourceType.textContent = state.file ? sourceLabel(state.file) : t("none");
}

function buildAtempoFilter(speed) {
  const filters = [];
  let remaining = speed;

  while (remaining > 2) {
    filters.push(2);
    remaining /= 2;
  }

  while (remaining < 0.5) {
    filters.push(0.5);
    remaining /= 0.5;
  }

  filters.push(remaining);
  return filters.map((value) => `atempo=${value.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`).join(",");
}

function applyPitchCompensation(player) {
  if ("preservesPitch" in player) {
    player.preservesPitch = true;
  }
  if ("mozPreservesPitch" in player) {
    player.mozPreservesPitch = true;
  }
  if ("webkitPreservesPitch" in player) {
    player.webkitPreservesPitch = true;
  }
}

function triggerDownload(url, name) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
}

function isAcceptedFile(file) {
  const lowerName = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((extension) => lowerName.endsWith(extension));
}

function extensionFor(file) {
  const lowerName = file.name.toLowerCase();
  const extension = ACCEPTED_EXTENSIONS.find((item) => lowerName.endsWith(item));
  return extension || ".mp3";
}

function sourceLabel(file) {
  const extension = extensionFor(file).replace(".", "").toUpperCase();
  return t("sourceAudio", { extension });
}

function makeDownloadName(fileName, speed) {
  const baseName = fileName.replace(/\.[^.]+$/, "").trim() || "audio";
  const safeBaseName = baseName.replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "audio";
  const speedName = speed.toFixed(2).replace(/\.?0+$/, "").replace(".", "p");
  return `${safeBaseName}-${speedName}x.mp3`;
}

function readableErrorKey(error) {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("SharedArrayBuffer")) {
    return "errorBlocked";
  }
  if (message.includes("fetch") || message.includes("load")) {
    return "errorLoad";
  }
  if (message.includes("convert")) {
    return "errorConvert";
  }
  return "errorGeneric";
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatTransfer(received, total) {
  if (!total) {
    return formatBytes(received);
  }
  return `${formatBytes(received)} / ${formatBytes(total)}`;
}

function transferRatio(received, total) {
  return total > 0 ? clamp(received / total, 0, 1) : 0;
}

function formatDuration(seconds) {
  const rounded = Math.max(0, Math.round(seconds));
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const remainingSeconds = rounded % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function roundToStep(value, step) {
  return Math.round(value / step) * step;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
