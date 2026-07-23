// background.js — Service Worker

const DEFAULT_SETTINGS = {
  quality: 92,
  saveMode: "ask",
  saveSubfolder: "",
  filenameTemplate: "{original}",
  conflictAction: "uniquify",
  theme: "system",
  language: "system",
  showNotification: true,
  convertWebp: true,
  convertPng: true,
  convertGif: false
};

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  await chrome.storage.sync.set({ ...DEFAULT_SETTINGS, ...stored });
  createContextMenu();
});

chrome.runtime.onStartup.addListener(() => {
  createContextMenu();
});

function createContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "saveAsJpg",
      title: "Save Image as JPG",
      contexts: ["image"]
    });
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "saveAsJpg" && info.srcUrl) {
    await processImage(info.srcUrl, tab);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SAVE_IMAGE") {
    processImage(message.url, null, message.saveAs).then(result => {
      sendResponse({ success: true, result });
    }).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  }
});

async function processImage(srcUrl, tab, forceSaveAs) {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);

  // saveAs dialog: always open when mode is "ask", or when explicitly forced
  const openSaveAs = forceSaveAs || settings.saveMode === "ask";

  const tabId = tab ? tab.id : (await getActiveTab())?.id;
  if (!tabId) return;

  let dataUrl = null;
  try {
    const result = await chrome.scripting.executeScript({
      target: { tabId },
      func: fetchImageAsDataURL,
      args: [srcUrl, settings.quality]
    });
    dataUrl = result?.[0]?.result || null;
  } catch (_) {}

  const filename = buildDownloadPath(srcUrl, settings);

  try {
    await chrome.downloads.download({
      url: dataUrl || srcUrl,
      filename: dataUrl ? filename : undefined,
      conflictAction: openSaveAs ? undefined : settings.conflictAction,
      saveAs: openSaveAs
    });

    if (!openSaveAs && settings.showNotification) {
      chrome.notifications?.create({
        type: "basic",
        iconUrl: "icons/icon48.png",
        title: "JPG Snap",
        message: `Saved: ${filename.split("/").pop()}`
      });
    }
  } catch (err) {
    console.error("download error:", err);
    // Fallback without filename
    chrome.downloads.download({ url: srcUrl, saveAs: openSaveAs });
  }
}

// ── helpers ──────────────────────────────────────────────

function buildFilenameOnly(srcUrl, settings) {
  let name = "image";
  try {
    const url = new URL(srcUrl);
    const parts = url.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || "image";
    name = last.replace(/\.[^.]+$/, "") || "image";
    name = name.replace(/[<>:"/\\|?*]/g, "_").substring(0, 100);
  } catch (_) {}

  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const date = `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  let filename = (settings.filenameTemplate || "{original}")
    .replace("{original}", name)
    .replace("{date}", date)
    .replace("{time}", time)
    .replace("{datetime}", `${date}_${time}`);

  return filename.replace(/[<>:"/\\|?*]/g, "_") + ".jpg";
}

// Removes characters invalid in Windows folder names and trims trailing
// dots/spaces per segment, while still allowing free-form Unicode names
// (e.g. Vietnamese with diacritics).
function sanitizeFolderPath(path) {
  return (path || "")
    .replace(/\\/g, "/")
    .split("/")
    .map(seg => seg
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/[. ]+$/, "")
      .trim())
    .filter(Boolean)
    .join("/");
}

function buildDownloadPath(srcUrl, settings) {
  const filename = buildFilenameOnly(srcUrl, settings);
  if (settings.saveMode === "subfolder" && settings.saveSubfolder) {
    const folder = sanitizeFolderPath(settings.saveSubfolder);
    if (folder) return folder + "/" + filename;
  }
  return filename;
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

// Injected into page context
function fetchImageAsDataURL(srcUrl, quality) {
  return new Promise((resolve) => {
    function tryConvert(img) {
      try {
        const canvas = document.createElement("canvas");
        canvas.width  = img.naturalWidth  || img.width  || 1;
        canvas.height = img.naturalHeight || img.height || 1;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/jpeg", (quality || 92) / 100));
      } catch (_) { resolve(null); }
    }

    const img1 = new Image();
    img1.crossOrigin = "anonymous";
    img1.onload = () => tryConvert(img1);
    img1.onerror = () => {
      const img2 = new Image();
      img2.onload = () => tryConvert(img2);
      img2.onerror = () => resolve(null);
      img2.src = srcUrl;
    };
    img1.src = srcUrl;
  });
}
