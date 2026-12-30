'use client';
// Data layer. On the live host it talks to the PHP API in /api.
// Where there is no PHP (e.g. the GitHub Pages preview) it falls back to
// "preview mode": the built-in seed data plus changes kept in this browser.
import SEED from './seed.json';
import { BASE } from './site';

const API = process.env.NEXT_PUBLIC_REL ? 'api' : BASE + '/api';
const LS = 'gpc-preview-store-v2';
const DAY = 86400000;
export const TRASH_DAYS = 30;
export const SING = { events: 'event', photos: 'photo', slides: 'hero picture', videos: 'YouTube video', clips: 'video', ministries: 'ministry', docs: 'PDF' };
export const KINDS = ['events', 'photos', 'slides', 'videos', 'clips', 'ministries', 'docs'];

let modeP = null;
export function apiMode() {
  if (!modeP) {
    modeP = fetch(API + '/content.php?ping=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j && j.ok ? 'live' : 'preview'))
      .catch(() => 'preview');
  }
  return modeP;
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- rules shared with api/lib.php ---------- */
export function endOf(ev) {
  // when the post stops showing as "upcoming"
  if (ev.showUntil) return new Date(ev.showUntil + 'T23:59:59').getTime();
  if (ev.date) return new Date(ev.date + 'T23:59:59').getTime();
  return Infinity;
}
export function applyRules(db, now = Date.now()) {
  let changed = false;
  for (const ev of db.events || []) {
    if (ev.status === 'live' && endOf(ev) < now && ev.onExpire === 'delete') {
      ev.status = 'trashed'; ev.trashedAt = endOf(ev); changed = true;
    }
  }
  for (const k of KINDS) {
    const before = (db[k] || []).length;
    db[k] = (db[k] || []).filter((x) => !(x.status === 'trashed' && now - (x.trashedAt || now) > TRASH_DAYS * DAY));
    if (db[k].length !== before) changed = true;
  }
  return changed;
}
export function publicView(db, now = Date.now()) {
  const live = (a) => (a || []).filter((x) => x.status === 'live');
  const events = live(db.events).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  return {
    upcoming: events.filter((e) => endOf(e) >= now),
    past: events.filter((e) => endOf(e) < now && e.onExpire !== 'delete').reverse(),
    photos: live(db.photos),
    slides: live(db.slides),
    videos: live(db.videos),
    clips: live(db.clips || SEED.clips),
    ministries: live(db.ministries || SEED.ministries).sort((a, b) => (a.order || 0) - (b.order || 0)),
    docs: live(db.docs).sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    hiddenVideos: (db.videos || []).filter((v) => v.status !== 'live').map((v) => v.youtubeId),
    settings: { ...(SEED.settings || {}), ...(db.settings || {}) },
    texts: db.texts || {},
  };
}

/* ---------- preview (browser) store ---------- */
function loadLocal() {
  try { const s = localStorage.getItem(LS); if (s) { const d = JSON.parse(s); for (const k of Object.keys(SEED)) if (d[k] === undefined) d[k] = JSON.parse(JSON.stringify(SEED[k])); return d; } } catch {}
  return JSON.parse(JSON.stringify(SEED));
}
const LSH = LS + '-history';
function histLocal() { try { return JSON.parse(localStorage.getItem(LSH) || '[]'); } catch { return []; } }
let nextUndo = false;
function snap(label) {
  // keep the last 15 versions in preview mode (browsers have little space)
  const h = histLocal(); const cur = localStorage.getItem(LS) || JSON.stringify(SEED);
  h.unshift({ id: uid(), at: Date.now(), label, db: cur, isUndo: nextUndo }); nextUndo = false;
  try { localStorage.setItem(LSH, JSON.stringify(h.slice(0, 15))); } catch { try { localStorage.setItem(LSH, JSON.stringify(h.slice(0, 3))); } catch {} }
}
let nextLabel = 'Change';
function saveLocal(db) {
  snap(nextLabel);
  try { localStorage.setItem(LS, JSON.stringify(db)); return true; }
  catch { alert('This browser is out of space for preview changes. Use smaller images.'); return false; }
}

/* ---------- public read ---------- */
let pubP = null;
export function getPublic() { return pubP || (pubP = loadPublic()); }
async function loadPublic() {
  const mode = await apiMode();
  if (mode === 'live') {
    try { const r = await fetch(API + '/content.php', { cache: 'no-store' }); if (r.ok) return { mode, ...(await r.json()) }; } catch {}
  }
  const db = loadLocal(); applyRules(db);
  return { mode: 'preview', ...publicView(db) };
}

/* ---------- YouTube ---------- */
let vidP = null;
export function getVideos() { return vidP || (vidP = loadVideos()); }
async function loadVideos() {
  const mode = await apiMode();
  let feed = [];
  if (mode === 'live') {
    try { const r = await fetch(API + '/youtube.php', { cache: 'no-store' }); if (r.ok) feed = (await r.json()).videos || []; } catch {}
  }
  const pub = await getPublic();
  const hidden = new Set(pub.hiddenVideos || []);
  const manual = (pub.videos || []).filter((v) => v.source === 'manual');
  const seen = new Set();
  const all = [...manual, ...feed]
    .filter((v) => v.youtubeId && !hidden.has(v.youtubeId) && !seen.has(v.youtubeId) && seen.add(v.youtubeId))
    .sort((a, b) => (b.published || '').localeCompare(a.published || ''));
  return { mode, videos: all, feedLoaded: feed.length > 0 };
}
export function ytId(input) {
  const s = String(input || '').trim();
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}

/* ---------- admin ---------- */
let csrf = '';
async function post(action, body = {}) {
  const r = await fetch(API + '/admin.php?action=' + action, {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({ error: 'Server error' }));
  if (j.csrf) csrf = j.csrf;
  if (!r.ok || j.error) throw new Error(j.error || 'Request failed');
  return j;
}
const lab = (l) => { nextLabel = l; };
export const admin = {
  async status() {
    const mode = await apiMode();
    if (mode === 'preview') return { mode, setup: true, loggedIn: true };
    return { mode, ...(await post('status')) };
  },
  setup: (password) => post('setup', { password }),
  login: (password) => post('login', { password }),
  logout: () => post('logout'),
  async all() {
    const mode = await apiMode();
    if (mode === 'live') return (await post('all')).db;
    const db = loadLocal(); if (applyRules(db)) { lab('Automatic: expired events and old trash tidied'); saveLocal(db); } return db;
  },
  async youtubeFeed() {
    const mode = await apiMode();
    if (mode !== 'live') return [];
    try { const r = await fetch(API + '/youtube.php?admin=1', { cache: 'no-store' }); return (await r.json()).videos || []; } catch { return []; }
  },
  async save(kind, item) {
    const mode = await apiMode(); lab(`${item.id ? 'Edited' : 'Added'} ${SING[kind] || kind}${item.title || item.name || item.caption ? ': ' + (item.title || item.name || item.caption) : ''}`);
    if (mode === 'live') return (await post('save', { kind, item })).db;
    const db = loadLocal(); db[kind] = db[kind] || [];
    if (!item.id && kind === 'ministries') { const b = (item.name || 'ministry').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || uid(); let id = b, n = 2; while (db[kind].some((x) => x.id === id)) id = b + '-' + n++; item = { ...item, id, order: db[kind].length, createdAt: Date.now(), status: item.status || 'live' }; db[kind].push(item); saveLocal(db); return db; }
    if (!item.id) { item.id = uid(); item.createdAt = Date.now(); item.status = item.status || 'live'; db[kind].unshift(item); }
    else { const i = db[kind].findIndex((x) => x.id === item.id); if (i >= 0) db[kind][i] = { ...db[kind][i], ...item }; else db[kind].unshift(item); }
    saveLocal(db); return db;
  },
  async setStatus(kind, id, status) {
    const mode = await apiMode(); lab({ live: 'Restored', archived: 'Archived', trashed: 'Deleted' }[status] + ' ' + kind.replace(/s$/, ''));
    if (mode === 'live') return (await post('status_set', { kind, id, status })).db;
    const db = loadLocal(); const x = (db[kind] || []).find((y) => y.id === id);
    if (x) { x.status = status; x.trashedAt = status === 'trashed' ? Date.now() : undefined; if (status === 'live' && kind === 'events' && endOf(x) < Date.now() && x.onExpire === 'delete') x.onExpire = 'past'; }
    saveLocal(db); return db;
  },
  async purge(kind, id) {
    const mode = await apiMode(); lab('Deleted for good: ' + kind.replace(/s$/, ''));
    if (mode === 'live') return (await post('purge', { kind, id })).db;
    const db = loadLocal(); db[kind] = (db[kind] || []).filter((x) => x.id !== id); saveLocal(db); return db;
  },
  async reorder(kind, ids) {
    const mode = await apiMode(); lab('Changed the order of ministries');
    if (mode === 'live') return (await post('reorder', { kind, ids })).db;
    const db = loadLocal(); for (const x of db[kind] || []) { const p = ids.indexOf(x.id); if (p >= 0) x.order = p; } saveLocal(db); return db;
  },
  async uploadPdf(file, onProgress) {
    const mode = await apiMode();
    if (mode !== 'live') return { url: URL.createObjectURL(file), size: file.size, preview: true }; // preview only: lasts until the page is closed
    return new Promise((res, rej) => {
      const fd = new FormData(); fd.append('file', file);
      const x = new XMLHttpRequest(); x.open('POST', API + '/admin.php?action=upload_pdf'); x.setRequestHeader('X-CSRF', csrf);
      x.upload.onprogress = (e) => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
      x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch {} if (j.csrf) csrf = j.csrf; x.status < 300 && j.url ? res(j) : rej(new Error(j.error || 'Upload failed. The file may be bigger than the hosting allows.')); };
      x.onerror = () => rej(new Error('Upload failed. Check the connection.')); x.send(fd);
    });
  },
  async settings(settings) {
    const mode = await apiMode(); lab('Changed settings');
    if (mode === 'live') return (await post('settings', { settings })).db;
    const db = loadLocal(); db.settings = { ...(SEED.settings || {}), ...(db.settings || {}), ...settings }; saveLocal(db); return db;
  },
  async uploadVideo(file, onProgress) {
    const mode = await apiMode();
    if (mode !== 'live') return URL.createObjectURL(file); // preview only: lasts until the page is closed
    return new Promise((res, rej) => {
      const fd = new FormData(); fd.append('file', file);
      const x = new XMLHttpRequest(); x.open('POST', API + '/admin.php?action=upload_video'); x.setRequestHeader('X-CSRF', csrf);
      x.upload.onprogress = (e) => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
      x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch {} if (j.csrf) csrf = j.csrf; x.status < 300 && j.url ? res(j.url) : rej(new Error(j.error || 'Upload failed. The file may be bigger than the hosting allows.')); };
      x.onerror = () => rej(new Error('Upload failed. Check the connection.')); x.send(fd);
    });
  },
  async upload(file) {
    const mode = await apiMode();
    if (mode === 'live') {
      const fd = new FormData(); fd.append('file', file);
      const r = await fetch(API + '/admin.php?action=upload', { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-CSRF': csrf } });
      const j = await r.json(); if (j.csrf) csrf = j.csrf; if (!r.ok || j.error) throw new Error(j.error || 'Upload failed'); return j.url;
    }
    return shrink(file, 1000, 0.72);
  },
  async texts(changes, label = 'Edited text') {
    const mode = await apiMode();
    if (mode === 'live') return (await post('texts', { changes, label })).db;
    lab(label); const db = loadLocal(); db.texts = { ...(db.texts || {}) };
    for (const [k, v] of Object.entries(changes)) { if (v === null || v === '') delete db.texts[k]; else db.texts[k] = v; }
    saveLocal(db); return db;
  },
  async history() {
    const mode = await apiMode();
    if (mode === 'live') return (await post('history')).history;
    return histLocal().map(({ id, at, label, undone, isUndo }) => ({ id, at, label, undone, isUndo }));
  },
  async restore(id) {
    // restoring is itself saved as a version, so it can be undone too
    const mode = await apiMode();
    if (mode === 'live') return (await post('restore', { id })).db;
    const v = histLocal().find((x) => x.id === id); if (!v) throw new Error('That version is no longer available.');
    lab('Went back to: ' + v.label); const db = JSON.parse(v.db); saveLocal(db); return db;
  },
  async undo() {
    const mode = await apiMode();
    if (mode === 'live') return (await post('undo')).db;
    const h = histLocal(); const v = h.find((x) => !x.isUndo && !x.undone);
    if (!v) throw new Error('Nothing left to undo.');
    v.undone = true; try { localStorage.setItem(LSH, JSON.stringify(h)); } catch {}
    nextUndo = true; lab('Undid: ' + v.label); const db = JSON.parse(v.db); saveLocal(db); return db;
  },
  async resetAll() {
    const mode = await apiMode();
    if (mode === 'live') return (await post('reset')).db;
    lab('Reset whole site to original'); const db = JSON.parse(JSON.stringify(SEED)); saveLocal(db); return db;
  },
  resetPreview() { try { localStorage.removeItem(LS); localStorage.removeItem(LSH); } catch {} },
};
function shrink(file, max, q) {
  return new Promise((res, rej) => {
    const img = new Image(); const u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      res(c.toDataURL('image/webp', q));
    };
    img.onerror = rej; img.src = u;
  });
}
