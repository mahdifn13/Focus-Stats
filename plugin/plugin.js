// Focus Stats plugin: host-side bridge.
// The dashboard runs in a sandboxed iframe. This file runs in the app itself and
// tells the dashboard when something changed, so it can reread the tasks.
const PLUGIN_ID = 'focus-stats'; // must match "id" in manifest.json

// The ACTION hook fires for every Redux action, and a running timer fires one
// per second. Wait until actions stop, but never longer than MAX_WAIT_MS, so a
// running timer still lets the dashboard catch up.
const QUIET_MS = 1500;
const MAX_WAIT_MS = 5000;
let timer = null;
let firstPendingAt = 0;

function frames() {
  return document.querySelectorAll('iframe[data-plugin-id="' + PLUGIN_ID + '"]');
}

async function notify() {
  timer = null;
  firstPendingAt = 0;
  const list = frames();
  if (!list.length) return;
  let tags = [];
  try {
    const fn = PluginAPI.getTags || PluginAPI.getAllTags;
    if (fn) tags = (await fn.call(PluginAPI)) || [];
  } catch (e) {
    console.warn('[focus-stats] could not read tags', e);
  }
  list.forEach((f) => {
    if (f.contentWindow) f.contentWindow.postMessage({ type: 'SP_STATE_CHANGED', tags }, '*');
  });
}

function schedule() {
  if (!frames().length) return;
  const now = Date.now();
  if (!firstPendingAt) firstPendingAt = now;
  if (timer) clearTimeout(timer);
  timer = setTimeout(notify, Math.max(0, Math.min(QUIET_MS, firstPendingAt + MAX_WAIT_MS - now)));
}

PluginAPI.registerHook(PluginAPI.Hooks.ACTION, schedule);
