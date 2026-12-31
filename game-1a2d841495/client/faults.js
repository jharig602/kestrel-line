import { NUMBER, BUILD } from './version.js';

/**
 * What went wrong, for whoever has to mend it. Kept on this device and sent nowhere: the player copies it under
 * Settings and passes it on, or does not. Never who they are: a profile's number is its login, so anything that
 * could be one, an address or a folder of theirs is taken out before a line is kept.
 */
const STORE = 'kestrel.faults', MOST = 12, LONG = 900;

/** The words of an error without anything that belongs to a person. */
export const plain = (text) => String(text ?? '')
  .replace(/\b(?:https?|file|blob|kestrel-line):\/*[^\s)'"]*/gi, (u) => { const at = u.match(/(?:client|server|shared|node_modules)\/[\w./-]+(?::\d+){0,2}/); return at ? at[0] : '(address)'; })
  .replace(/[A-Z]:[\\/][^\s)'"]*|\/(?:home|Users)\/[^\s)'"]*/gi, '(folder)')
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '(mail)')
  .replace(/\b[0-9a-f]{12,}\b/gi, '(number)').replace(/[A-Za-z0-9_-]{24,}/g, '(number)')
  .slice(0, LONG);

export function makeFaults(store, { now = () => Date.now(), build = `v${NUMBER} ${BUILD}` } = {}) {
  let rows = [], where = () => '';
  try { const q = JSON.parse(store.getItem(STORE)); if (Array.isArray(q)) rows = q.filter((r) => r && typeof r.what === 'string').slice(0, MOST); } catch { /* nothing kept, or not ours */ }
  const save = () => { try { store.setItem(STORE, JSON.stringify(rows)); } catch { /* no room: it is still there until the page closes */ } };
  return {
    /** `at` says where in the game somebody is, in a word or two. */
    place(at) { where = at; },
    note(error, kind = 'error') {
      const what = plain(error?.message || error || 'Unknown'), from = plain(String(error?.stack || '').split('\n').filter((l) => /^\s*at |@/.test(l)).slice(0, 6).map((l) => l.trim()).join('\n'));
      const same = rows.find((r) => r.what === what && r.from === from && r.build === build), at = Math.floor(now() / 60000) * 60000;
      // An error in the picture comes back with every picture: count it, and write it down at 1, 10, 100...
      if (same) { same.n++; same.at = at; if (/^10*$/.test(String(same.n))) save(); return same; }
      let place = ''; try { place = plain(where()); } catch { /* the game was not far enough along to say */ }
      const row = { kind, what, from, place, build, at, n: 1 }; rows = [row, ...rows].slice(0, MOST); save(); return row;
    },
    get count() { return rows.length; },
    clear() { rows = []; save(); },
    text(device = '') { return [`Kestrel Line, problem report. ${build}`, plain(device), '', ...rows.map((r) => `${new Date(r.at).toISOString().slice(0, 16)}  ${r.build}  ${r.kind} x${r.n}  ${r.place}\n${r.what}\n${r.from}\n`)].join('\n'); },
  };
}

let mine; export const faults = () => (mine ??= makeFaults(globalThis.localStorage));
/** Listen on this page. Pictures and sounds that fail to load say so without an error object. */
export function watchFaults(page = globalThis) {
  page.addEventListener('error', (e) => { if (e.error || e.message) faults().note(e.error || e.message); });
  page.addEventListener('unhandledrejection', (e) => faults().note(e.reason, 'promise'));
}
