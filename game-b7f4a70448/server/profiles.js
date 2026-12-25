/**
 * Who people are between raids. One JSON file each, owned by the server.
 *
 * Your kit stays in the file while you are out and is only rewritten when the raid ends, so
 * a server crash mid-raid costs you nothing. Dying costs you everything; crashing does not.
 */

import { makeItem, hasItem } from '../shared/items/registry.js';
import { makeInventory, makeInvGrid, addToGrid, stow } from '../shared/items/inventory.js';
import { TRADERS, STASH_ROWS, SKILLS, skillLevel } from '../shared/data/traders.js';

const memoryStore = () => { const m = new Map(); return { read: (f) => m.get(f) ?? null, write: (f, text) => { m.set(f, text); } }; };

/** Where saves go: read(file) gives text or null. Nothing is kept until somebody says where. */
let store = memoryStore();
export function useStore(s) { store = s; loaded.clear(); }

const loaded = new Map();
const VALID = /^[a-f0-9]{32}$/;
export const randomHex = (bytes) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');

export function readJson(file) {
  try { return JSON.parse(store.read(file)); } catch { return null; }
}
export function writeJson(file, value) { store.write(file, JSON.stringify(value)); }

export function newProfile(name) {
  const p = {
    id: randomHex(16), name, created: Date.now(), money: 45000, xp: 0,
    inv: makeInventory(), stash: makeInvGrid(10, STASH_ROWS[0]),
    traders: Object.fromEntries(TRADERS.map((t) => [t.id, { rep: 0, spent: 0 }])),
    quests: {}, stations: {}, skills: Object.fromEntries(Object.keys(SKILLS).map((k) => [k, 0])),
    insured: [], returns: [], scavAt: 0,
    stats: { raids: 0, out: 0, died: 0, missing: 0, kills: 0, best: 0, streak: 0 },
  };
  const ctx = { inv: p.inv };
  const gun = makeItem('carbine-line', { condition: 0.9 });
  p.inv.equip.primary = gun;
  for (const id of ['rig-canvas', 'helm-liner', 'bag-sling']) stow(ctx, makeItem(id, { condition: 0.95 }));
  for (const [id, n] of [['545-standard', 60], ['med-tin', 1], ['med-bandage', 1], ['med-tourniquet', 1]]) stow(ctx, makeItem(id, { n }));
  for (const [id, n] of [['pistol-mk3', 1], ['9mm-ball', 50], ['545-standard', 60], ['545-standard', 60], ['smg-rattle', 1], ['9mm-ball', 60], ['rig-canvas', 1], ['med-tin', 1], ['med-bandage', 1], ['med-splint', 1], ['bag-sling', 1]]) {
    addToGrid(p.stash, makeItem(id, { n, condition: 0.8 }));
  }
  loaded.set(p.id, p);
  saveProfile(p);
  return p;
}

export function loadProfile(id) {
  if (typeof id !== 'string' || !VALID.test(id)) return null;
  if (loaded.has(id)) return loaded.get(id);
  const p = readJson(`profiles/${id}.json`);
  if (!p) return null;
  // Items removed from the game since this was saved would throw on every lookup.
  for (const g of [p.stash, p.inv.pockets, p.inv.bag, p.inv.secure]) if (g) g.items = g.items.filter((e) => hasItem(e.item.id));
  loaded.set(id, p);
  return p;
}
export function saveProfile(p) { writeJson(`profiles/${p.id}.json`, p); }

/** What your skills and Bivouac change in a raid, as plain multipliers. */
export function perksOf(p) {
  const s = (k) => skillLevel(p.skills[k] || 0, k), st = p.stations;
  return {
    stamina: 1 - s('endurance') * 0.035,
    heal: (1 - s('medic') * 0.03) * [1, 0.85, 0.7][st.infirmary || 0],
    search: (1 - s('scavenge') * 0.035) * ((st.radio || 0) >= 1 ? 0.75 : 1),
    aim: 1 - s('marksman') * 0.02,
    money: p.money,
  };
}
