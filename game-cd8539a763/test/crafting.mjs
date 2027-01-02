// Making things takes time, runs while nobody is here, and is worth doing (all three asked for by the user).
import assert from 'node:assert/strict';
import { RECIPES, craftLevel, making, minutesOf, skillFor } from '../shared/data/workshop.js';
import { TRADERS, bestOffer } from '../shared/data/traders.js';
import { PROJECTS } from '../shared/data/projects.js';
import { QUESTS } from '../shared/data/quests.js';
import { CRAFT, LOCKERS } from '../shared/tuning.js';
import { SKILLS } from '../shared/data/training.js';
import { logistics } from '../server/logistics.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { addToGrid, countIn, everyItem, makeInvGrid } from '../shared/items/inventory.js';
import { collect, craft, unmake, upgrade } from '../server/economy.js';
import { settleLockers } from '../server/lockers.js';
import { loadProfile, newProfile, saveProfile, useStore } from '../server/profiles.js';
const files = new Map(), store = { read: (k) => files.get(k), write: (k, v) => files.set(k, v) }; useStore(store);
const fresh = () => { const p = newProfile('Maker'); for (const s of PROJECTS) p.stations[s.id] = 2; p.skills.craft = 0; p.stash = makeInvGrid(10, 40); return p; };
const give = (p, r, times, fir) => { for (let k = 0; k < times; k++) for (const [id, n] of Object.entries(r.needs)) for (let i = 0; i < n; i++) assert(addToGrid(p.stash, makeItem(id, { fir }))); };
const hoist = RECIPES.find((r) => r.id === 'supply-chain-hoist'), MIN = 60000, t = 1e12;

// Five minutes to four hours, and never less than it was made of.
const rich = newProfile('Rich'); for (const s of Object.values(rich.traders)) { s.rep = 99; s.spent = 1e8; } for (const q of QUESTS) rich.quests[q.id] = { s: 'done', g: [] };
const worth = (id, n = 1) => bestOffer(rich, makeItem(id, { n, mag: 0 }), { wanted: null })?.price || 0;
for (const r of RECIPES) {
  const m = minutesOf(r); assert(m >= CRAFT.LEAST && m <= CRAFT.MOST, r.id);
  const parts = Object.entries(r.needs).reduce((a, [id, n]) => a + worth(id) * n, 0), made = worth(r.id, r.n) * r.piles; assert(made >= parts, `${r.id}: ${made} from ${parts}`);
}
const times = RECIPES.map((r) => minutesOf(r)); assert(Math.min(...times) <= 5 && Math.max(...times) === 240 && times.filter((m) => m >= 20 && m <= 60).length > 30);

// One after another at one station, also with the game closed; made of finds it is a find.
{
  const p = fresh(); p.skills.craft = 1e4; const m = minutesOf(hoist, p); give(p, hoist, 1, false); give(p, hoist, 2, true);
  for (let i = 0; i < 3; i++) assert.equal(craft(p, hoist.id, t), null);
  assert.deepEqual(making(p).map((q) => (q.at - t) / MIN), [m, 2 * m, 3 * m]); assert.deepEqual(making(p).map((q) => q.items[0].fir), [true, true, false]);
  assert.match(craft(p, hoist.id, t), /Missing/);
  saveProfile(p); useStore(store); const q = loadProfile(p.id); assert.deepEqual(making(q).map((x) => x.job), making(p).map((x) => x.job));
  // Stopped: the parts come back as they were, and what waited moves up.
  assert.equal(unmake(q, q.returns[0].at, hoist.id, t + 5 * MIN), null); assert.equal(countIn([q.stash], 'l-ratchet'), 1); assert([...everyItem({ stash: q.stash })].find((it) => it.id === 'l-ratchet').fir);
  assert.deepEqual(making(q).map((x) => (x.at - t) / MIN), [5 + m, 5 + 2 * m]);
  assert.match(unmake(q, 1, hoist.id, t), /Mail/); assert.equal(collect(q, t + (5 + m) * MIN), 1); assert.match(unmake(q, t + (5 + m) * MIN, hoist.id, t + 999 * MIN), /Mail/);
}
{ const p = fresh(); give(p, hoist, CRAFT.LINE + 1, true); for (let i = 0; i < CRAFT.LINE; i++) assert.equal(craft(p, hoist.id, t), null); const was = structuredClone(p); assert.match(craft(p, hoist.id, t), /Finish/); assert.deepEqual(p, was); }
// Some of each: what was bought is used up first, so finds are kept for whoever asks for them.
{ const p = fresh(); give(p, hoist, 1, true); addToGrid(p.stash, makeItem('l-ratchet')); p.stash.items.splice(p.stash.items.findIndex((e) => e.item.id === 'l-shackle'), 1); addToGrid(p.stash, makeItem('l-shackle'));
  assert.equal(craft(p, hoist.id, t), null); assert(!p.returns[0].items[0].fir); assert([...everyItem({ stash: p.stash })].find((it) => it.id === 'l-ratchet').fir); }

// The Crafting skill (asked for by the user): learned by making, faster with each level, and the best recipes wait for it.
{
  const p = fresh(), m = minutesOf(hoist), at = (n) => SKILLS.craft.per * n * n; give(p, hoist, 3, true); assert.equal(craftLevel(p), 0);
  assert.equal(craft(p, hoist.id, t), null); assert.equal(p.skills.craft, m); assert.equal(unmake(p, p.returns[0].at, hoist.id, t), null); assert.equal(p.skills.craft, 0, 'stopping it teaches nothing');
  const slow = minutesOf(hoist, p); p.skills.craft = at(10); assert.equal(craftLevel(p), 10); assert(minutesOf(hoist, p) < slow * .7); craft(p, hoist.id, t); assert.equal(p.skills.craft, at(10), 'ten is the top');
  for (const [minutes, level] of CRAFT.OPENS) {
    const r = RECIPES.find((q) => skillFor(q) === level); assert(minutesOf(r) >= minutes); const q = fresh(); q.stations[r.station] = 5; give(q, r, 2, true); q.skills.craft = at(level) - 1; const was = structuredClone(q);
    assert.match(craft(q, r.id, t), /Crafting level/); assert.deepEqual(q, was);
    assert(logistics(q, { op: 'queueRecipe', id: r.id }, t) || logistics(q, { op: 'startBatch' }, t)); assert(!making(q).length, 'nor by a work order');
    q.skills.craft = at(level); assert.equal(craft(q, r.id, t), null, r.id);
  }
  // Nobody can be stuck: plenty needs no skill at all, and an old save starts at nothing.
  assert(RECIPES.filter((r) => !skillFor(r)).length > RECIPES.length / 2); const old = newProfile('Old'); delete old.skills.craft; saveProfile(old); useStore(store); assert.equal(loadProfile(old.id).skills.craft, 0);
}

// Whatever a station asks for and boxes hardly hold can be made, and not only at that station when it is already better than it is.
for (const id of ['supply-oxygen-bottle', 'supply-chain-hoist', 'supply-listening-dish', 'supply-parachute-silk', 'supply-radiator-core', 'l-manometer', 'l-pitlamp', 'l-rescuer']) assert(RECIPES.some((r) => r.id === id), id);

// The Gun Safe and the Armor Locker: one of each, growing, never lost and never sold.
{
  const p = newProfile('Safe'), boxes = () => p.stash.items.map((e) => e.item).filter((it) => itemDef(it.id).built); assert.equal(boxes().length, 0);
  for (const [n, k] of Object.values(LOCKERS).entries()) for (let level = 1; level < k.ROWS.length; level++) {
    p.stations[k.station] = level; settleLockers(p); settleLockers(p); assert.equal(boxes().length, n + 1); const b = boxes()[n]; assert.deepEqual([b.pack.w, b.pack.h], [10, k.ROWS[level]]);
    assert(addToGrid(b.pack, makeItem(n ? 'helm-liner' : 'carbine-line'))); assert.equal(b.pack.items.length, level); assert.equal(bestOffer(p, { ...b, pack: null }), null);
  }
  saveProfile(p); useStore(store); const q = loadProfile(p.id), kept = q.stash.items.filter((e) => itemDef(e.item.id).built); assert.deepEqual(kept.map((e) => e.item.pack.items.length), [5, 5]);
  const full = newProfile('Full'); full.stash = makeInvGrid(1, 1); full.stations.armory = 1; settleLockers(full); settleLockers(full); assert.equal(full.returns.length, 1);
}
assert.equal(typeof upgrade, 'function'); assert(TRADERS.length);
console.log(RECIPES.length, 'recipes: time, order, stopping, finds and the two safes are fine.'); process.exit(0);
{
  // What is still in the backpack after a raid does as well, and only once the stash has none left.
  const p = newProfile('Bag'), r = RECIPES.find((q) => !q.level && Object.keys(q.needs).length > 1), [first, ...rest] = Object.entries(r.needs);
  p.stash = makeInvGrid(10, 20); p.inv.bag = makeInvGrid(8, 8); p.returns = [];
  for (const [id, n] of rest) for (let k = 0; k < n; k++) addToGrid(p.stash, makeItem(id));
  for (let k = 0; k < first[1]; k++) addToGrid(p.inv.pockets, makeItem(first[0]));
  if (countIn([p.inv.pockets], first[0]) >= first[1]) assert.match(craft(p, r.id, 1000), /Missing/, 'pockets are for the next raid');
  for (let k = 0; k < first[1] + 1; k++) addToGrid(p.inv.bag, makeItem(first[0]));
  assert.equal(craft(p, r.id, 1000), null); assert.equal(countIn([p.inv.bag], first[0]), 1); assert.equal(p.returns.length, 1);
}
