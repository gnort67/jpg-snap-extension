// shared.js — i18n, theme, helpers

const I18N = {
  en: {
    appName: "JPG Snap",
    appDesc: "Save any image as JPG directly from the right-click menu",
    settings: "Settings",
    general: "General",
    quality: "JPEG Quality",
    qualityHint: "Higher quality = larger file size",

    // Save location modes
    saveLocation: "Save Location",
    saveModeLabel: "Save Mode",
    saveModeAsk: "Ask every time",
    saveModeAskDesc: "Browser shows a Save As dialog — you pick any folder on your computer",
    saveModeDownloads: "Downloads folder",
    saveModeDownloadsDesc: "Saved directly to your Downloads folder (or a subfolder)",
    saveModeSubfolder: "Downloads subfolder",
    saveModeSubfolderDesc: "Saved into a custom subfolder inside Downloads",
    subfolderLabel: "Subfolder path",
    subfolderPlaceholder: "e.g. Photos/JPG",
    subfolderHint: "Relative to Downloads — name it anything, use / for nested folders (e.g. Work/Screenshots)",

    filenameTemplate: "Filename Template",
    filenameTemplateHint: "Click a variable to insert",
    filenameTemplatePlaceholder: "{original}",
    conflictAction: "If file already exists",
    uniquify: "Auto rename",
    overwrite: "Overwrite",
    prompt: "Ask me",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    language: "Language",
    langEn: "English",
    langVi: "Tiếng Việt",
    langSystem: "System default",
    notifications: "Show notification after saving",
    convertWebp: "Convert WebP images",
    convertPng: "Convert PNG images",
    convertGif: "Convert GIF (first frame only)",
    save: "Save settings",
    saved: "Settings saved",
    openOptions: "Open settings",
    pageImages: "Images on this page",
    noImages: "No images found on this page",
    loading: "Scanning images…",
    saveAll: "Save all as JPG",
    saveSelected: "Save selected",
    selectAll: "Select all",
    deselectAll: "Deselect all",
    imageSaved: "Image saved",
    imageError: "Could not save image",
    rightClickTip: "Right-click any image on any page to save as JPG",
    preview: "Preview",
    unknown: "Unknown",
    saving: "Saving…",
    done: "Done",
    errorInvalidFolder: "Folder name can't contain \\ : * ? \" < > |",
    previewLabel: "FILENAME PREVIEW",
    count: (n) => `${n} image${n !== 1 ? "s" : ""}`,
    savingBtn: "Saving…",
    savedAllBtn: "Saved!",
    scanning: "Scanning page…",
  },
  vi: {
    appName: "JPG Snap",
    appDesc: "Lưu bất kỳ ảnh nào sang JPG từ menu chuột phải",
    settings: "Cài đặt",
    general: "Chung",
    quality: "Chất lượng JPEG",
    qualityHint: "Chất lượng cao hơn = tệp lớn hơn",

    saveLocation: "Vị trí lưu",
    saveModeLabel: "Chế độ lưu",
    saveModeAsk: "Hỏi mỗi lần",
    saveModeAskDesc: "Trình duyệt hiển thị hộp thoại Save As — bạn chọn bất kỳ thư mục nào trên máy",
    saveModeDownloads: "Thư mục Downloads",
    saveModeDownloadsDesc: "Lưu thẳng vào thư mục Downloads (không hỏi)",
    saveModeSubfolder: "Thư mục con trong Downloads",
    saveModeSubfolderDesc: "Lưu vào một thư mục con tuỳ chỉnh bên trong Downloads",
    subfolderLabel: "Đường dẫn thư mục con",
    subfolderPlaceholder: "vd: Photos/JPG",
    subfolderHint: "Tương đối với Downloads — đặt tên tuỳ ý, dùng / để tạo thư mục lồng nhau (vd: Ảnh/Đã chuyển)",

    filenameTemplate: "Mẫu tên tệp",
    filenameTemplateHint: "Nhấn vào biến để chèn",
    filenameTemplatePlaceholder: "{original}",
    conflictAction: "Nếu tệp đã tồn tại",
    uniquify: "Tự đổi tên",
    overwrite: "Ghi đè",
    prompt: "Hỏi tôi",
    theme: "Giao diện",
    themeLight: "Sáng",
    themeDark: "Tối",
    themeSystem: "Theo hệ thống",
    language: "Ngôn ngữ",
    langEn: "English",
    langVi: "Tiếng Việt",
    langSystem: "Mặc định hệ thống",
    notifications: "Hiển thị thông báo sau khi lưu",
    convertWebp: "Chuyển đổi ảnh WebP",
    convertPng: "Chuyển đổi ảnh PNG",
    convertGif: "Chuyển đổi GIF (khung đầu tiên)",
    save: "Lưu cài đặt",
    saved: "Đã lưu cài đặt",
    openOptions: "Mở cài đặt",
    pageImages: "Ảnh trên trang này",
    noImages: "Không tìm thấy ảnh nào trên trang này",
    loading: "Đang quét ảnh…",
    saveAll: "Lưu tất cả dạng JPG",
    saveSelected: "Lưu đã chọn",
    selectAll: "Chọn tất cả",
    deselectAll: "Bỏ chọn tất cả",
    imageSaved: "Đã lưu ảnh",
    imageError: "Không thể lưu ảnh",
    rightClickTip: "Chuột phải vào bất kỳ ảnh nào để lưu dạng JPG",
    preview: "Xem trước",
    unknown: "Không rõ",
    saving: "Đang lưu…",
    done: "Xong",
    errorInvalidFolder: "Tên thư mục không được chứa \\ : * ? \" < > |",
    previewLabel: "XEM TRƯỚC TÊN TỆP",
    count: (n) => `${n} ảnh`,
    savingBtn: "Đang lưu…",
    savedAllBtn: "Đã lưu!",
    scanning: "Đang quét trang…",
  }
};

// saveMode: "ask" | "downloads" | "subfolder"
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

async function getSettings() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  // Cache a lightweight copy locally so theme/lang can be applied instantly
  // on next open (avoids a flash of the wrong theme before storage.sync resolves).
  try {
    localStorage.setItem("jpgsnap_cache", JSON.stringify({
      theme: settings.theme,
      language: settings.language
    }));
  } catch (_) {}
  return settings;
}

// Reads the small local cache synchronously so the page can paint in the
// right theme immediately, before the async chrome.storage.sync call resolves.
function getCachedThemePrefs() {
  try {
    const raw = localStorage.getItem("jpgsnap_cache");
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { theme: "system", language: "system" };
}

// Removes characters that are invalid in Windows folder names, trims
// trailing dots/spaces from each path segment (also invalid on Windows),
// but otherwise allows free-form naming — including Vietnamese diacritics,
// spaces, dashes, underscores, and any other Unicode letters.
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

// Characters that are always invalid in a Windows folder/file name.
const INVALID_FOLDER_CHARS = /[<>:"\\|?*\x00-\x1F]/;

async function getLang(settings) {
  if (!settings) settings = await getSettings();
  const lang = settings.language;
  if (lang === "vi") return "vi";
  if (lang === "en") return "en";
  const nav = navigator.language || "en";
  return nav.startsWith("vi") ? "vi" : "en";
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else if (theme === "light") {
    root.setAttribute("data-theme", "light");
  } else {
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "dark" : "light");
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => {
      if (document.documentElement.getAttribute("data-theme-mode") === "system") {
        root.setAttribute("data-theme", e.matches ? "dark" : "light");
      }
    });
  }
  root.setAttribute("data-theme-mode", theme);
}

// Build filename (no folder prefix — folder handled by saveMode)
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

// Build full download path based on saveMode
function buildDownloadPath(srcUrl, settings) {
  const filename = buildFilenameOnly(srcUrl, settings);
  if (settings.saveMode === "subfolder" && settings.saveSubfolder) {
    const folder = sanitizeFolderPath(settings.saveSubfolder);
    if (folder) return folder + "/" + filename;
  }
  // "downloads" → just filename (goes to root Downloads)
  return filename;
}
