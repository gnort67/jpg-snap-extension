// popup.js

let t = I18N.en;
let settings = {};
let images = [];          // full collected list for the current tab
let selected = new Set(); // indices into `images`
let activeFilter = "all";
let activeTabId = null;

async function init() {
  // Apply the last-known theme instantly from cache, before storage.sync
  // resolves, so the popup never flashes the wrong theme on open.
  applyTheme(getCachedThemePrefs().theme);
  showLoading();

  settings = await getSettings();
  const lang = await getLang(settings);
  t = I18N[lang];
  applyTheme(settings.theme);
  applyTranslations();
  await loadImages();
}

function applyTranslations() {
  document.getElementById('headerTitle').textContent = t.appName;
  document.getElementById('tipText').textContent = t.rightClickTip;
  document.getElementById('loadingLabel').textContent = t.loading;
  document.getElementById('emptyLabel').textContent = t.noImages;
  document.getElementById('sectionTitle').textContent = t.pageImages.toUpperCase();
  document.getElementById('selectAllLabel').textContent = t.selectAll;
  document.getElementById('btnSaveAllLabel').textContent = t.saveAll;
  document.getElementById('btnSaveSelectedLabel').textContent = t.saveSelected;
  document.getElementById('btnSettings').title = t.settings;
  document.getElementById('btnRescan').title = t.rescan;
}

async function loadImages() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) {
    showEmpty(); return;
  }
  activeTabId = tab.id;
  selected.clear();
  activeFilter = "all";
  showLoading();
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectPageImages,
      args: [settings.minImageSize ?? 32]
    });
    images = (results?.[0]?.result || []).filter(i => i?.src);
    sortImagesBySize(images);
    updateBadge(tab.id, images.length);
    images.length === 0 ? showEmpty() : showImages();
  } catch (_) { showEmpty(); }
}

// Larger images (likely real content photos) surface first; images whose
// dimensions we never learned (w or h === 0) naturally sink to the bottom
// since they sort as the smallest area, without needing a separate branch.
function sortImagesBySize(list) {
  list.sort((a, b) => (b.w * b.h) - (a.w * a.h));
}

function updateBadge(tabId, count) {
  try {
    chrome.action.setBadgeText({ text: count > 0 ? String(count) : "", tabId });
    chrome.action.setBadgeBackgroundColor({ color: "#1565C0", tabId });
  } catch (_) {}
}

// Injected into the page. `minSize` comes from settings so the "skip small
// images" threshold configured in Settings → Behaviour is actually honored
// (previously hardcoded to 32 with no way to change it).
function collectPageImages(minSize) {
  const seen = new Set(), results = [];
  const floor = Number.isFinite(minSize) ? minSize : 32;
  // allowUnknown: skip the min-size check when we genuinely don't know the
  // image's real dimensions yet (e.g. <img> not finished loading). For
  // background-images we DO know the size (the element's own box), so we
  // always enforce the size floor for those — otherwise every CSS sprite,
  // icon, and tracking pixel on the page (which report w=0,h=0) sails
  // through the old "w === 0" bypass and pollutes "Save all" with dozens of
  // tiny, low-quality images.
  function add(src, w, h, alt, allowUnknown) {
    if (!src || src.startsWith('data:') || seen.has(src)) return;
    if (!allowUnknown && (w < floor || h < floor)) return;
    seen.add(src);
    results.push({ src, w: w || 0, h: h || 0, alt: alt || '' });
  }
  document.querySelectorAll('img').forEach(img =>
    add(img.src, img.naturalWidth, img.naturalHeight, img.alt, true));
  document.querySelectorAll('*').forEach(el => {
    const bg = window.getComputedStyle(el).backgroundImage;
    if (bg && bg !== 'none') {
      const m = bg.match(/url\(["']?([^"')]+)["']?\)/);
      if (m) {
        const rect = el.getBoundingClientRect();
        add(m[1], Math.round(rect.width), Math.round(rect.height), '', false);
      }
    }
  });
  document.querySelectorAll('picture source').forEach(s => {
    const first = (s.srcset || '').split(',')[0].trim().split(' ')[0];
    if (first) add(first, 0, 0, '', true);
  });
  return results.slice(0, 120);
}

function showLoading() {
  document.getElementById('loadingState').style.display = 'none';
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('tipBanner').style.display = 'none';
  document.getElementById('sectionHeader').style.display = 'none';
  document.getElementById('filterRow').style.display = 'none';
  document.getElementById('footerBar').style.display = 'none';

  const list = document.getElementById('imageList');
  list.style.display = 'flex';
  list.style.flexDirection = 'column';
  list.style.gap = '8px';
  list.innerHTML = Array.from({ length: 5 }).map((_, i) => `
    <div class="skeleton-item fade-in" style="animation-delay:${i * 40}ms">
      <div class="skel-thumb skeleton"></div>
      <div class="skel-info">
        <div class="skel-line skeleton" style="width:${70 - i * 4}%"></div>
        <div class="skel-line skel-line-short skeleton"></div>
      </div>
    </div>
  `).join('');
}
function showEmpty() {
  document.getElementById('loadingState').style.display = 'none';
  document.getElementById('emptyState').style.display = 'flex';
  document.getElementById('imageList').style.display = 'none';
  document.getElementById('sectionHeader').style.display = 'none';
  document.getElementById('filterRow').style.display = 'none';
  document.getElementById('tipBanner').style.display = 'flex';
  document.getElementById('footerBar').style.display = 'none';
}
function showImages() {
  document.getElementById('loadingState').style.display = 'none';
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('tipBanner').style.display = 'none';
  document.getElementById('sectionHeader').style.display = 'flex';
  document.getElementById('footerBar').style.display = 'flex';
  renderFilterChips();
  renderList();
}

// ── Format filter chips ──────────────────────────────────────

function extBadge(src) {
  const ext = getExtFromUrl(src);
  return ext === "unknown" ? "IMG" : ext.toUpperCase();
}

function renderFilterChips() {
  const row = document.getElementById('filterRow');
  const counts = new Map();
  images.forEach(img => {
    const ext = extBadge(img.src);
    counts.set(ext, (counts.get(ext) || 0) + 1);
  });
  const exts = Array.from(counts.keys()).sort();

  if (exts.length <= 1) {
    row.style.display = 'none';
    row.innerHTML = '';
    return;
  }
  row.style.display = 'flex';
  row.innerHTML = '';

  const allChip = document.createElement('button');
  allChip.className = 'chip filter-chip' + (activeFilter === 'all' ? ' active' : '');
  allChip.textContent = `${t.filterAll} (${images.length})`;
  allChip.addEventListener('click', () => setFilter('all'));
  row.appendChild(allChip);

  exts.forEach(ext => {
    const chip = document.createElement('button');
    chip.className = 'chip filter-chip' + (activeFilter === ext ? ' active' : '');
    chip.textContent = `${ext} (${counts.get(ext)})`;
    chip.addEventListener('click', () => setFilter(ext));
    row.appendChild(chip);
  });
}

function setFilter(filter) {
  activeFilter = filter;
  selected.clear(); // avoid "hidden but still selected" confusion
  renderFilterChips();
  renderList();
}

function visibleImages() {
  if (activeFilter === 'all') return images.map((img, i) => ({ img, i }));
  return images
    .map((img, i) => ({ img, i }))
    .filter(({ img }) => extBadge(img.src) === activeFilter);
}

function renderList() {
  const list = document.getElementById('imageList');
  list.style.display = 'flex';
  list.style.flexDirection = 'column';
  list.style.gap = '8px';
  list.innerHTML = '';
  const visible = visibleImages();
  visible.forEach(({ img, i }, renderIndex) => list.appendChild(buildImageItem(img, i, renderIndex)));
  updateFooter();
}

function buildImageItem(img, index, renderIndex) {
  const div = document.createElement('div');
  div.className = 'image-item fade-in';
  div.dataset.index = index;
  div.style.animationDelay = `${Math.min(renderIndex * 30, 200)}ms`;
  if (selected.has(index)) div.classList.add('selected');
  const ext = extBadge(img.src);
  const name = getFileName(img.src);
  const sizeStr = img.w && img.h ? `${img.w}×${img.h}` : t.unknown;
  div.innerHTML = `
    <div class="image-thumb-wrap">
      <img class="image-thumb" src="${esc(img.src)}" alt="${esc(img.alt)}" loading="lazy">
      <span class="material-icons-round image-thumb-placeholder" style="display:none">broken_image</span>
    </div>
    <div class="image-info">
      <div class="image-name truncate">${esc(name)}</div>
      <div class="image-meta">
        <span class="image-type-badge">${esc(ext)}</span>
        <span>${esc(sizeStr)}</span>
      </div>
    </div>
    <div class="image-action">
      <div class="check-icon"><span class="material-icons-round">check</span></div>
      <button class="save-btn-single" data-index="${index}">
        <span class="material-icons-round">download</span>
      </button>
    </div>`;
  const thumbImg = div.querySelector('.image-thumb');
  thumbImg.addEventListener('error', () => {
    thumbImg.style.display = 'none';
    thumbImg.nextElementSibling.style.display = 'flex';
  });
  div.querySelector('.save-btn-single').addEventListener('click', async (e) => {
    e.stopPropagation();
    await saveOne(img, e.currentTarget);
  });
  div.addEventListener('click', () => toggleSelect(index, div));
  return div;
}

function toggleSelect(index, el) {
  selected.has(index) ? (selected.delete(index), el.classList.remove('selected'))
                      : (selected.add(index),    el.classList.add('selected'));
  updateFooter();
}

function updateFooter() {
  const visible = visibleImages();
  const visibleCount = visible.length;
  const selectedVisibleCount = visible.filter(({ i }) => selected.has(i)).length;

  const selCount = document.getElementById('selectionCount');
  const btnSel   = document.getElementById('btnSaveSelected');
  const btnAll   = document.getElementById('btnSaveAll');
  if (selectedVisibleCount > 0) {
    selCount.style.display = 'block';
    selCount.textContent = t.count(selectedVisibleCount);
    btnSel.style.display = 'flex';
  } else {
    selCount.style.display = 'none';
    btnSel.style.display = 'none';
  }
  btnAll.style.display = 'flex';
  const isAll = visibleCount > 0 && selectedVisibleCount === visibleCount;
  document.getElementById('selectAllLabel').textContent = isAll ? t.deselectAll : t.selectAll;
  document.getElementById('btnSelectAll').querySelector('.material-icons-round').textContent =
    isAll ? 'check_box' : 'check_box_outline_blank';
}

// ── Save logic ────────────────────────────────────────────

async function saveOne(img, btn) {
  const origIcon = btn.querySelector('.material-icons-round').textContent;
  btn.disabled = true;
  btn.querySelector('.material-icons-round').textContent = 'autorenew';
  btn.style.animation = 'spin .8s linear infinite';
  try {
    await doSave(img.src);
    btn.querySelector('.material-icons-round').textContent = 'check';
    // Only show snackbar when NOT in "ask" mode (ask mode opens browser dialog, no need for snackbar)
    if (settings.saveMode !== 'ask') showSnackbar(t.imageSaved, 'check_circle', false);
  } catch (_) {
    showSnackbar(t.imageError, 'error', true);
    btn.querySelector('.material-icons-round').textContent = origIcon;
  } finally {
    btn.disabled = false;
    btn.style.animation = '';
    setTimeout(() => { btn.querySelector('.material-icons-round').textContent = origIcon; }, 1800);
  }
}

async function doSave(srcUrl) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const openSaveAs = settings.saveMode === 'ask';

  const ext = getExtFromUrl(srcUrl);
  const convert = shouldConvertExt(ext, settings);
  const finalExt = convert ? 'jpg' : ext;

  let dataUrl = null;
  if (convert) {
    try {
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: convertToJpg,
        args: [srcUrl, settings.quality]
      });
      dataUrl = res?.[0]?.result || null;
    } catch (_) {}
  }

  const filename = buildDownloadPath(srcUrl, settings, finalExt);

  await chrome.downloads.download({
    url: dataUrl || srcUrl,
    filename: dataUrl && !openSaveAs ? filename : undefined,
    conflictAction: openSaveAs ? undefined : settings.conflictAction,
    saveAs: openSaveAs
  });
}

function convertToJpg(srcUrl, quality) {
  return new Promise(resolve => {
    function convert(img) {
      try {
        const c = document.createElement('canvas');
        c.width  = img.naturalWidth  || img.width  || 1;
        c.height = img.naturalHeight || img.height || 1;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        resolve(c.toDataURL('image/jpeg', (quality || 92) / 100));
      } catch (_) { resolve(null); }
    }
    const i1 = new Image(); i1.crossOrigin = 'anonymous';
    i1.onload = () => convert(i1);
    i1.onerror = () => { const i2 = new Image(); i2.onload = () => convert(i2); i2.onerror = () => resolve(null); i2.src = srcUrl; };
    i1.src = srcUrl;
  });
}

// ── Utilities ─────────────────────────────────────────────

function getFileName(src) {
  try { const u = new URL(src); return u.pathname.split('/').pop() || 'image'; } catch { return 'image'; }
}
function esc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

let _sbTimer;
function showSnackbar(msg, icon='check', isError=false) {
  const sb = document.getElementById('snackbar');
  document.getElementById('snackbarMsg').textContent  = msg;
  document.getElementById('snackbarIcon').textContent = icon;
  sb.style.color = isError ? 'var(--md-error)' : '';
  clearTimeout(_sbTimer);
  sb.classList.add('show');
  _sbTimer = setTimeout(() => sb.classList.remove('show'), 2500);
}

// ── Event listeners ───────────────────────────────────────

document.getElementById('btnSettings').addEventListener('click', () => chrome.runtime.openOptionsPage());

document.getElementById('btnRescan').addEventListener('click', async (e) => {
  const icon = e.currentTarget.querySelector('.material-icons-round');
  e.currentTarget.disabled = true;
  icon.style.animation = 'spin .6s linear infinite';
  await loadImages();
  icon.style.animation = '';
  e.currentTarget.disabled = false;
});

document.getElementById('btnSelectAll').addEventListener('click', () => {
  const visible = visibleImages();
  const allSelected = visible.length > 0 && visible.every(({ i }) => selected.has(i));
  visible.forEach(({ i }) => allSelected ? selected.delete(i) : selected.add(i));
  renderList();
});

function setBulkButtonBusy(btn, labelEl, busy, icon) {
  const iconEl = btn.querySelector('.material-icons-round');
  btn.disabled = busy;
  if (busy) {
    iconEl.dataset.orig = iconEl.textContent;
    iconEl.textContent = 'autorenew';
    iconEl.style.animation = 'spin .8s linear infinite';
    labelEl.dataset.orig = labelEl.textContent;
    labelEl.textContent = t.savingBtn;
  } else {
    iconEl.textContent = icon || iconEl.dataset.orig || iconEl.textContent;
    iconEl.style.animation = '';
    labelEl.textContent = labelEl.dataset.orig || labelEl.textContent;
  }
}

document.getElementById('btnSaveAll').addEventListener('click', async () => {
  const btn = document.getElementById('btnSaveAll');
  const label = document.getElementById('btnSaveAllLabel');
  const targets = visibleImages().map(({ img }) => img);
  document.getElementById('btnSaveSelected').disabled = true;
  setBulkButtonBusy(btn, label, true);
  let done = 0;
  for (const img of targets) {
    label.textContent = t.savingProgress(done + 1, targets.length);
    try { await doSave(img.src); } catch (_) {}
    done++;
  }
  setBulkButtonBusy(btn, label, false, 'download_for_offline');
  document.getElementById('btnSaveSelected').disabled = selected.size === 0;
  if (settings.saveMode !== 'ask') showSnackbar(`${t.count(targets.length)} — ${t.done}`, 'download_done', false);
});

document.getElementById('btnSaveSelected').addEventListener('click', async () => {
  const btn = document.getElementById('btnSaveSelected');
  const label = document.getElementById('btnSaveSelectedLabel');
  const targets = Array.from(selected).map(i => images[i]);
  document.getElementById('btnSaveAll').disabled = true;
  setBulkButtonBusy(btn, label, true);
  let done = 0;
  for (const img of targets) {
    label.textContent = t.savingProgress(done + 1, targets.length);
    try { await doSave(img.src); } catch (_) {}
    done++;
  }
  setBulkButtonBusy(btn, label, false, 'download');
  document.getElementById('btnSaveAll').disabled = false;
  if (settings.saveMode !== 'ask') showSnackbar(`${t.count(targets.length)} — ${t.done}`, 'download_done', false);
});

init();
