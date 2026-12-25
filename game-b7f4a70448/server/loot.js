/**
 * What is in things.
 *
 * A table is [id, weight, min, max]. An id starting with '#' means "anything tagged that",
 * weighted by rarity, so adding an item to the registry is enough to put it in the world.
 */

import { ITEMS, itemDef, itemsWhere, makeItem, defaultAmmo } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid, makeInventory, stow } from '../shared/items/inventory.js';

const RARITY_WEIGHT = [100, 34, 10, 2.6, 0.35];

const TABLES = {
  crate: [2, 4, [['#tool', 30], ['#military', 22], ['#electronics', 14], ['545-standard', 14, 15, 45], ['762-standard', 9, 10, 30], ['#mod', 6], ['#backpack', 4], ['#armour', 5], ['#weapon', 7]]],
  medbox: [2, 4, [['#med', 70], ['#medical', 34]]],
  toolbox: [2, 4, [['#tool', 80], ['#electronics', 22], ['l-repairkit', 4]]],
  locker: [1, 3, [['#house', 22], ['#food', 18], ['#value', 9], ['#armour', 7], ['9mm-ball', 14, 10, 40], ['#med', 12], ['#backpack', 5], ['#mod', 5], ['#key', 1.2], ['smg-rattle', 2], ['pistol-mk3', 5]]],
  cabinet: [1, 3, [['#doc', 5], ['#house', 24], ['#value', 14], ['#electronics', 14], ['#key', 2.2], ['#food', 10]]],
  ammobox: [2, 4, [['9mm-ball', 20, 20, 60], ['9mm-steel', 6, 10, 30], ['545-standard', 24, 20, 60], ['545-hp', 8, 10, 30], ['545-ap', 4, 8, 20], ['762-standard', 16, 15, 40], ['762-ap', 3, 5, 15], ['12g-buck', 14, 6, 20], ['12g-slug', 6, 4, 12]]],
  safe: [4, 6, [['#value', 40], ['l-goldbar', 10], ['l-crypto', 7], ['#doc', 14], ['545-ap', 8, 20, 50], ['762-ap', 8, 15, 40], ['mod-scope', 8], ['mod-can', 8], ['l-warhead', 3], ['l-kestrel', 2.5], ['med-stim', 8]]],
};
const LOOSE = [['#tool', 22], ['#house', 20], ['#food', 15], ['#electronics', 14], ['#med', 12], ['#medical', 8], ['#value', 7], ['#military', 8], ['#doc', 1.2]];

const pools = new Map();
function pool(tag) {
  if (!pools.has(tag)) {
    const want = tag === 'armour' ? (d) => ['helmet', 'body'].includes(d.type) : (d) => d.tag === tag || d.type === tag;
    pools.set(tag, itemsWhere((d) => want(d) && d.rarity < 4).map((d) => [d.id, RARITY_WEIGHT[d.rarity]]));
  }
  return pools.get(tag);
}

/** One roll of a table. `luck` above 1 tilts weights toward the rarer things. */
function roll(table, rng, luck, fir = true) {
  const row = table[pickIndex(table.map((r) => r[1]), rng)];
  let id = row[0], n = rng.int(row[2] || 1, row[3] || 1);
  if (id[0] === '#') {
    const p = pool(id.slice(1));
    id = p[pickIndex(p.map(([q, w]) => w * Math.pow(luck, ITEMS[q].rarity)), rng)][0];
    if (itemDef(id).type === 'ammo') n = rng.int(10, 30);
  }
  const d = itemDef(id);
  const opts = { n, fir };
  if (['weapon', 'helmet', 'body'].includes(d.type)) opts.condition = rng.range(0.4, 0.95);
  if (d.type === 'weapon') opts.mag = rng.int(0, 8);
  return makeItem(id, opts);
}
function pickIndex(weights, rng) {
  let r = rng.next() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) return i; }
  return weights.length - 1;
}

export function fillContainer(c, rng, danger = 1) {
  const g = makeInvGrid(c.gw, c.gh);
  const [lo, hi, table] = TABLES[c.kind];
  const luck = 1 + (danger - 1) * 0.35;
  for (let i = rng.int(lo, hi); i > 0; i--) addToGrid(g, roll(table, rng, luck));
  return g;
}
export function looseItem(rng, danger = 1) { return roll(LOOSE, rng, 1 + (danger - 1) * 0.35); }

// ---------------------------------------------------------------------------
// What people are carrying
// ---------------------------------------------------------------------------

const KITS = {
  scav: {
    weapon: [['smg-rattle', 26], ['shotgun-farm', 24], ['pistol-mk3', 22], ['carbine-line', 20], ['shotgun-drover', 7]],
    body: [[null, 52], ['rig-canvas', 40], ['rig-scout', 8]], helmet: [[null, 60], ['helm-liner', 38], ['helm-signals', 5]],
    bag: [[null, 45], ['bag-sling', 45], ['bag-day', 10]], cond: [0.35, 0.75], extra: [1, 3], hot: 0.08,
  },
  contractor: {
    weapon: [['carbine-marker', 34], ['smg-cutter', 24], ['rifle-kestrel', 12], ['rifle-drift', 13], ['shotgun-drover', 12], ['carbine-line', 8]],
    body: [['rig-scout', 48], ['rig-linesman', 36], ['rig-quartermaster', 9], ['rig-canvas', 10]], helmet: [['helm-signals', 58], ['helm-breaker', 26], [null, 16]],
    bag: [['bag-day', 55], ['bag-line', 28], ['bag-sling', 17]], cond: [0.6, 0.95], extra: [2, 4], hot: 0.3,
  },
  guard: {
    weapon: [['carbine-marker', 40], ['smg-cutter', 30], ['shotgun-drover', 20], ['rifle-drift', 16]],
    body: [['rig-scout', 40], ['rig-linesman', 60]], helmet: [['helm-signals', 60], ['helm-breaker', 30], [null, 10]],
    bag: [['bag-day', 70], ['bag-line', 30]], cond: [0.6, 0.9], extra: [1, 3], hot: 0.25,
  },
};
const BOSS = {
  registrar: { weapon: 'rifle-registrar', body: 'rig-quartermaster', helmet: null, bag: 'bag-line', ammo: '762-ap', carry: [['key-registry', 0.5], ['doc-ledger', 0.6], ['l-goldbar', 0.6], ['mod-scope', 0.5]] },
  concierge: { weapon: 'smg-cutter', body: 'rig-quartermaster', helmet: null, bag: 'bag-line', ammo: '9mm-steel', carry: [['key-suite', 0.5], ['doc-photo', 0.6], ['l-goldbar', 0.7], ['mod-can', 0.6], ['l-brandy', 1]] },
  warden: { weapon: 'rifle-drift', body: 'rig-revetment', helmet: 'helm-breaker', bag: 'bag-freight', ammo: '762-ap', carry: [['key-pump', 0.5], ['doc-roll', 0.6], ['l-warhead', 0.4], ['l-crypto', 0.4]] },
};
const HOT = { '9mm': '9mm-steel', '5.45': '545-ap', '7.62': '762-ap', '12g': '12g-slug' };

/** Dress somebody. The result is an ordinary inventory: it is exactly what you will find. */
export function makeKit(kind, rng, bossId = null) {
  const inv = makeInventory();
  // Never the secure container: that is a player's privilege, and it would hide loot.
  const put = (it) => stow({ inv }, it, ['pockets', 'bag']);
  const boss = BOSS[bossId];
  const k = KITS[kind] || KITS.guard;
  const pick = (t) => t[pickIndex(t.map((r) => r[1]), rng)][0];
  const cond = () => (boss ? rng.range(0.85, 1) : rng.range(...k.cond));

  const gun = makeItem(boss ? boss.weapon : pick(k.weapon), { condition: cond(), fir: true });
  const cal = Object.keys(HOT).find((c) => defaultAmmo(gun.id).startsWith({ '9mm': '9mm', '5.45': '545', '7.62': '762', '12g': '12g' }[c]));
  gun.ammoId = boss ? boss.ammo : rng.chance(k.hot) ? HOT[cal] : gun.ammoId;
  if (kind !== 'scav' && rng.chance(0.3)) gun.mods.optic = makeItem('mod-reflex', { fir: true });
  if (kind !== 'scav' && rng.chance(0.18)) gun.mods.muzzle = makeItem(rng.pick(['mod-brake', 'mod-can']), { fir: true });
  inv.equip.primary = gun;
  for (const [slot, id] of [['body', boss ? boss.body : pick(k.body)], ['helmet', boss ? boss.helmet : pick(k.helmet)], ['backpack', boss ? boss.bag : pick(k.bag)]]) {
    if (id) put(makeItem(id, { condition: cond(), fir: true }));
  }
  put(makeItem(gun.ammoId, { n: rng.int(12, 40), fir: true }));
  if (kind !== 'scav') put(makeItem(rng.pick(['med-tin', 'med-field', 'med-tourniquet']), { fir: true }));
  if (kind === 'contractor') put(makeItem('l-tags', { fir: true }));
  for (const [id, p] of boss ? boss.carry : []) if (rng.chance(p)) put(makeItem(id, { fir: true, n: 1 }));
  for (let i = rng.int(...k.extra); i > 0; i--) put(looseItem(rng, kind === 'scav' ? 1 : 2));
  return inv;
}
