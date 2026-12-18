// Focus Stats plugin: host-side bridge.
// The dashboard runs in a sandboxed iframe. This file runs in the app itself and
// (1) tells the dashboard when something changed, so it can reread the tasks, and
// (2) tells it whether the app is in light or dark mode, because the iframe cannot see that.
const PLUGIN_ID = 'focus-stats'; // must match "id" in manifest.json

// The ACTION hook fires for every Redux action, and a running timer fires one
// per second. Wait until actions stop. If they never stop (a timer is running),
// refresh every MAX_WAIT_MS at first and then only every BUSY_MAX_WAIT_MS, because
// each refresh rereads all tasks and the archive. A quiet moment resets this.
const QUIET_MS = 1500;
const MAX_WAIT_MS = 5000;
const BUSY_MAX_WAIT_MS = 30000;
let busy = false;
let timer = null;
let firstPendingAt = 0;
let lastTheme;

function frames() {
  return document.querySelectorAll('iframe[data-plugin-id="' + PLUGIN_ID + '"]');
}

function luminance(css) {
  const m = /rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,\/]+([\d.]+))?/.exec(css || '');
  if (!m) return null;
  if (m[4] !== undefined && parseFloat(m[4]) === 0) return null; // transparent
  return (m[1] * 299 + m[2] * 587 + m[3] * 114) / 1000;
}

// 'dark', 'light' or null when it cannot be told.
function hostTheme() {
  try {
    const els = [document.body, document.documentElement].filter(Boolean);
    const s = els.map((e) => String(e.className || '') + ' ' + String(e.getAttribute('data-theme') || '')).join(' ');
    const dark = /\b(is)?-?dark-?(theme|mode)?\b/i.test(s);
    const light = /\b(is)?-?light-?(theme|mode)?\b/i.test(s);
    if (dark && !light) return 'dark';
    if (light && !dark) return 'light';
    for (const el of els) {
      const L = luminance(getComputedStyle(el).backgroundColor);
      if (L !== null) return L < 128 ? 'dark' : 'light';
    }
  } catch (e) {
    console.warn('[focus-stats] could not read theme', e);
  }
  return null;
}

function pushTheme(force) {
  const t = hostTheme();
  if (!force && t === lastTheme) return;
  lastTheme = t;
  frames().forEach((f) => {
    if (f.contentWindow) f.contentWindow.postMessage({ type: 'SP_THEME', theme: t }, '*');
  });
}

async function notify() {
  timer = null;
  // Forced by the wait limit (actions kept coming) means a timer is running.
  busy = Date.now() - firstPendingAt >= (busy ? BUSY_MAX_WAIT_MS : MAX_WAIT_MS) - 50;
  firstPendingAt = 0;
  const list = frames();
  if (!list.length) return;
  let tags = [];
  try {
    tags = (await PluginAPI.getAllTags()) || [];
  } catch (e) {
    console.warn('[focus-stats] could not read tags', e);
  }
  const theme = hostTheme();
  list.forEach((f) => {
    if (f.contentWindow) f.contentWindow.postMessage({ type: 'SP_STATE_CHANGED', tags, theme }, '*');
  });
}

function schedule() {
  if (!frames().length) return;
  const now = Date.now();
  if (!firstPendingAt) firstPendingAt = now;
  if (timer) clearTimeout(timer);
  timer = setTimeout(notify, Math.max(0, Math.min(QUIET_MS, firstPendingAt + (busy ? BUSY_MAX_WAIT_MS : MAX_WAIT_MS) - now)));
}

PluginAPI.registerHook(PluginAPI.Hooks.ACTION, schedule);

// A freshly opened dashboard asks once for the theme instead of waiting for the next action.
// The dashboard frame is sandboxed and may not be allowed to download or use the clipboard.
// It sends the finished share-card picture here and this side saves or copies it.
// Only a PNG data URL from our own frame is accepted, and the file name is fixed.
function saveImage(e, d) {
  const reply = (ok, msg) => e.source.postMessage({ type: 'FS_IMAGE_DONE', ok, mode: d.mode, msg }, '*');
  const url = typeof d.dataUrl === 'string' ? d.dataUrl : '';
  if (!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(url) || url.length > 12000000) return reply(false, '');
  let blob;
  try {
    const bin = atob(url.slice('data:image/png;base64,'.length));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    blob = new Blob([bytes], { type: 'image/png' });
  } catch (err) {
    return reply(false, '');
  }
  if (d.mode === 'copy') {
    try {
      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(
        () => reply(true, 'Copied. Paste it where you want.'),
        () => reply(false, '')
      );
    } catch (err) {
      reply(false, '');
    }
    return;
  }
  try {
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = 'focus-stats.png';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 10000);
    reply(true, 'Saved as focus-stats.png. Look in your Downloads folder, or a save dialog may have opened.');
  } catch (err) {
    reply(false, '');
  }
}

try {
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    if (!Array.from(frames()).some((f) => f.contentWindow === e.source)) return;
    if (d.type === 'FS_HELLO') e.source.postMessage({ type: 'SP_THEME', theme: hostTheme() }, '*');
    else if (d.type === 'FS_IMAGE') saveImage(e, d);
  });
  // The app flips a class on <body> when the user changes theme; pass it on right away.
  const mo = new MutationObserver(() => pushTheme(false));
  [document.body, document.documentElement].filter(Boolean).forEach((el) =>
    mo.observe(el, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] })
  );
} catch (e) {
  console.warn('[focus-stats] theme watcher not started', e);
}
