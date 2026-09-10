// shared.js — i18n, theme, settings schema, and the save/convert decision
// logic shared by background.js, popup.js and options.js.

const I18N = {
  en: {
    appName: "PixGrab",
    appTagline: "Bulk Image Downloader",
    appDesc: "Scan any webpage and download multiple images at once, with optional JPG conversion",
    settings: "Settings",
    general: "General",
    sectionQuality: "Output Quality",
    sectionAppearance: "Appearance",
    sectionBehaviour: "Behaviour",
    quality: "JPEG Quality",
    qualityHint: "Higher quality = larger file size. Only applies to images that get converted.",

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
    convertWebpHint: "When off, WebP images download in their original format",
    convertPng: "Convert PNG images",
    convertPngHint: "When off, PNG images download in their original format",
    convertGif: "Convert GIF (first frame only)",
    convertGifHint: "When off, GIFs download as-is — animation stays intact",
    save: "Save settings",
    saved: "Settings saved",
    openOptions: "Open settings",
    pageImages: "Images on this page",
    noImages: "No images found on this page",
    loading: "Scanning images…",
    saveAll: "Save all",
    saveSelected: "Save selected",
    selectAll: "Select all",
    deselectAll: "Deselect all",
    imageSaved: "Image saved",
    imageError: "Could not save image",
    rightClickTip: "Right-click any image on any page to save it — or open this popup to grab many at once",
    preview: "Preview",
    unknown: "Unknown",
    saving: "Saving…",
    done: "Done",
    errorInvalidFolder: "Folder name can't contain \\ : * ? \" < > |",
    previewLabel: "FILENAME PREVIEW",
    count: (n) => `${n} image${n !== 1 ? "s" : ""}`,
    savingBtn: "Saving…",
    savingProgress: (i, n) => `Saving ${i} of ${n}…`,
    savedAllBtn: "Saved!",
    scanning: "Scanning page…",
    rescan: "Rescan page",
    rescanning: "Rescanning…",
    filterAll: "All",
    filterOther: "Other",
    minSize: "Skip small images",
    minSizeHint: "Images smaller than this (icons, tracking pixels…) are hidden from the list",
    minSizePx: (n) => `${n}px`,
    sortHint: "Largest images first",
    imageCountBadgeTitle: (n) => `${n} image${n !== 1 ? "s" : ""} found on this page`,
  },
  vi: {
    appName: "PixGrab",
    appTagline: "Tải hàng loạt ảnh",
    appDesc: "Quét bất kỳ trang web nào và tải nhiều ảnh cùng lúc, có thể chuyển đổi sang JPG",
    settings: "Cài đặt",
    general: "Chung",
    sectionQuality: "Chất lượng đầu ra",
    sectionAppearance: "Giao diện",
    sectionBehaviour: "Hành vi",
    quality: "Chất lượng JPEG",
    qualityHint: "Chất lượng cao hơn = tệp lớn hơn. Chỉ áp dụng cho ảnh được chuyển đổi.",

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
    convertWebpHint: "Khi tắt, ảnh WebP sẽ tải về đúng định dạng gốc",
    convertPng: "Chuyển đổi ảnh PNG",
    convertPngHint: "Khi tắt, ảnh PNG sẽ tải về đúng định dạng gốc",
    convertGif: "Chuyển đổi GIF (khung đầu tiên)",
    convertGifHint: "Khi tắt, GIF được tải nguyên bản — vẫn giữ hoạt ảnh",
    save: "Lưu cài đặt",
    saved: "Đã lưu cài đặt",
    openOptions: "Mở cài đặt",
    pageImages: "Ảnh trên trang này",
    noImages: "Không tìm thấy ảnh nào trên trang này",
    loading: "Đang quét ảnh…",
    saveAll: "Lưu tất cả",
    saveSelected: "Lưu đã chọn",
    selectAll: "Chọn tất cả",
    deselectAll: "Bỏ chọn tất cả",
    imageSaved: "Đã lưu ảnh",
    imageError: "Không thể lưu ảnh",
    rightClickTip: "Chuột phải vào ảnh để lưu — hoặc mở popup này để tải nhiều ảnh cùng lúc",
    preview: "Xem trước",
    unknown: "Không rõ",
    saving: "Đang lưu…",
    done: "Xong",
    errorInvalidFolder: "Tên thư mục không được chứa \\ : * ? \" < > |",
    previewLabel: "XEM TRƯỚC TÊN TỆP",
    count: (n) => `${n} ảnh`,
    savingBtn: "Đang lưu…",
    savingProgress: (i, n) => `Đang lưu ${i}/${n}…`,
    savedAllBtn: "Đã lưu!",
    scanning: "Đang quét trang…",
    rescan: "Quét lại trang",
    rescanning: "Đang quét lại…",
    filterAll: "Tất cả",
    filterOther: "Khác",
    minSize: "Ẩn ảnh nhỏ",
    minSizeHint: "Ảnh nhỏ hơn kích thước này (icon, pixel theo dõi…) sẽ bị ẩn khỏi danh sách",
    minSizePx: (n) => `${n}px`,
    sortHint: "Ảnh lớn nhất hiển thị trước",
    imageCountBadgeTitle: (n) => `Tìm thấy ${n} ảnh trên trang này`,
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
  convertGif: false,
  minImageSize: 32
};

async function getSettings() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  // Cache a lightweight copy locally so theme/lang can be applied instantly
  // on next open (avoids a flash of the wrong theme before storage.sync resolves).
  try {
    localStorage.setItem("pixgrab_cache", JSON.stringify({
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
    const raw = localStorage.getItem("pixgrab_cache");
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

// ── Format / conversion decision ────────────────────────────
//
// This is the single source of truth for "does this image get converted to
// JPG, or downloaded in its original format?" — used by both background.js
// (right-click menu) and popup.js (popup list), so the two entry points can
// never drift out of sync with each other again.
//
// Extensions the app recognizes as a real image type. Anything else falls
// back to "unknown" and is always converted (canvas + JPG) since there is
// no dedicated toggle — and no guarantee the browser can display it as-is.
const KNOWN_IMAGE_EXTS = ["jpg", "jpeg", "png", "webp", "gif", "svg", "avif", "bmp"];

function getExtFromUrl(src) {
  try {
    const last = new URL(src).pathname.split("/").pop() || "";
    const ext = last.split(".").pop().toLowerCase().split("?")[0];
    return KNOWN_IMAGE_EXTS.includes(ext) ? ext : "unknown";
  } catch (_) {
    return "unknown";
  }
}

/**
 * Decide whether `ext` should be converted to JPG given the user's settings.
 * Centralized so enabling/disabling "Convert PNG/WebP/GIF" in Settings has
 * one, and only one, code path that honors it.
 */
function shouldConvertExt(ext, settings) {
  switch (ext) {
    case "jpg":
    case "jpeg":
      return false; // already a JPG — never re-encode
    case "webp":
      return !!settings.convertWebp;
    case "png":
      return !!settings.convertPng;
    case "gif":
      return !!settings.convertGif;
    default:
      // svg / avif / bmp / unknown — no dedicated toggle exists, so we keep
      // the extension's original promise ("save any image as JPG") for
      // formats users have no way to opt out of individually.
      return true;
  }
}

// Build filename (no folder prefix — folder handled by saveMode).
// `finalExt` is whatever getExtFromUrl()/shouldConvertExt() decided for this
// particular image — "jpg" when converting, the original extension otherwise.
function buildFilenameOnly(srcUrl, settings, finalExt) {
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

  const ext = finalExt || "jpg";
  return filename.replace(/[<>:"/\\|?*]/g, "_") + "." + ext;
}

// Build full download path based on saveMode.
function buildDownloadPath(srcUrl, settings, finalExt) {
  const filename = buildFilenameOnly(srcUrl, settings, finalExt);
  if (settings.saveMode === "subfolder" && settings.saveSubfolder) {
    const folder = sanitizeFolderPath(settings.saveSubfolder);
    if (folder) return folder + "/" + filename;
  }
  // "downloads" → just filename (goes to root Downloads)
  return filename;
}
