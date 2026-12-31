/**
 * A copy of somebody's whole save as one piece of text, and putting it back. Only for the game that runs in the
 * browser, where clearing the browser's data would otherwise be the end of everything.
 *
 * It holds their login, so it is theirs to keep and not to pass around. The raid log on the Stats page is for that.
 * Nothing here touches the page: `store` is localStorage, or anything like it.
 */
import { levelOf, rescaleXp } from '../shared/data/traders.js';

export const SAVE = 'kestrel.save.', FRIENDS = 'kestrel.friends.';
const KIND = 'kestrel-line save', ID = /^[a-f0-9]{32}$/;
const keys = (store) => Array.from({ length: store.length }, (_, i) => store.key(i)).filter((k) => k?.startsWith(SAVE));
const parsed = (text) => { try { return JSON.parse(text); } catch { return null; } };
const whole = (p, id) => (p && typeof p === 'object' && p.id === id && p.inv && p.stash ? p : null);
/** Their own files. Second copies are left out, and made again when it is put back. */
const mine = (file, id) => new RegExp(`^(profiles/${id}\\.json|clock/${id}\\.json|raids/${id}(\\.\\d+)?\\.json|market\\.json)$`).test(file);

/** The text to keep, or null when there is nothing worth keeping. */
export function packSave(store, id, now = Date.now()) {
  if (!ID.test(id)) return null;
  const files = {}, get = (f) => store.getItem(SAVE + f);
  for (const k of keys(store)) { const f = k.slice(SAVE.length); if (mine(f, id) && parsed(get(f)) !== null) files[f] = get(f); }
  // Whichever of the two will read, as the game itself would do.
  for (const f of [`profiles/${id}.json`, `raids/${id}.json`]) if (!files[f] && parsed(get(`${f}.last`)) !== null && get(`${f}.last`) !== null) files[f] = get(`${f}.last`);
  if (!whole(parsed(files[`profiles/${id}.json`] ?? null), id)) return null;
  // Who their friends are, and the key that proves it is them. Not one of the game's files, so it never goes along to a friend's game.
  const friends = store.getItem(FRIENDS + id) || undefined;
  return JSON.stringify({ kind: KIND, v: 1, made: new Date(now).toISOString(), id, files, friends });
}

const about = (p, made) => ({ id: p.id, name: String(p.name || ''), level: levelOf(rescaleXp(Number(p.xp) || 0,p.xpCurve)), money: Number(p.money) || 0, raids: Number(p.stats?.raids) || 0, made });
/** Who is in this text? { copy, who }, or { err } in words for the person who picked the file. */
export function readCopy(text) {
  const copy = parsed(text);
  if (copy?.game === 'kestrel-line') return { err: 'That is a raid log, not a save' };
  if (copy?.kind !== KIND || !ID.test(copy.id) || !copy.files || typeof copy.files !== 'object') return { err: 'That is not a save from this game' };
  if (copy.v !== 1) return { err: 'That save is from a newer version of the game' };
  const p = whole(parsed(copy.files[`profiles/${copy.id}.json`] ?? null), copy.id);
  if (!p) return { err: 'That save is damaged' };
  return { copy, who: about(p, copy.made) };
}

/**
 * Put it back, all of it or none of it. The game must not be running: it would write its own idea of things over the top.
 * Whoever was here before is kept under `kestrel.before`, one deep, so a wrong file is not the end of them.
 */
export function restore(store, slot, copy) {
  const { id } = copy, was = store.getItem(slot) || '', put = {}, old = new Map();
  for (const [f, text] of Object.entries(copy.files)) if (mine(f, id) && typeof text === 'string' && parsed(text) !== null) { put[SAVE + f] = text; if (!/\.\d+\.json$|^market/.test(f)) put[`${SAVE}${f}.last`] = text; }
  delete put[`${SAVE}clock/${id}.json.last`];
  const before = packSave(store, was);
  if (typeof copy.friends === 'string' && parsed(copy.friends)?.me) put[FRIENDS + id] = copy.friends;
  put[slot] = id; if (before) put['kestrel.before'] = before;
  // Raids they went on after the copy was made belong to what is being replaced.
  const gone = keys(store).filter((k) => /(profiles|clock|raids)\//.test(k) && k.includes(`/${id}`) && !(k in put));
  const set = (k, v) => { if (v === null) store.removeItem(k); else store.setItem(k, v); };
  for (const k of [...Object.keys(put), ...gone]) old.set(k, store.getItem(k));
  try { for (const k of gone) set(k, null); for (const [k, v] of Object.entries(put)) set(k, v); } catch {
    for (const k of old.keys()) set(k, null);
    for (const [k, v] of old) set(k, v);
    return 'There is no room for it in this browser. Nothing has changed';
  }
  return null;
}
