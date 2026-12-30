// The Roughnecks' corner, and handing in parts for an upgrade a few at a time.
import assert from 'node:assert/strict';
import { newProfile, useStore, saveProfile, loadProfile, perksOf, mend } from '../server/profiles.js';
import { addParts, upgrade, settleHaul } from '../server/economy.js';
import { logistics, protect } from '../server/logistics.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { CORNER, PROJECTS, project, stillNeeds, handedIn, canteenRate } from '../shared/data/projects.js';
import { STATIONS } from '../shared/data/traders.js';
import { HONORS } from '../shared/data/honors.js';
import { SCAVENGER } from '../shared/tuning.js';
import { canteenPrice, mailQuote } from '../shared/data/haul.js';
import { wanted, needsOf } from '../shared/data/wanted.js';
import { itemUses } from '../client/ui/itemLinks.js';
import { buildable } from '../client/ui/notices.js';
import { supplies } from '../client/ui/preflight.js';
import { makeItem, valueOf, itemDef } from '../shared/items/registry.js';
import { addToGrid, foundInStash, makeInvGrid, everyItem } from '../shared/items/inventory.js';

const files = new Map(); useStore({ read: (k) => files.get(k), write: (k, v) => files.set(k, v) });
const fresh = (name) => { const p = newProfile(name); p.stash = makeInvGrid(10, 60); p.money = 5e6; return p; };
const put = (p, id, n = 1, o = {}) => { for (let i = 0; i < n; i++) { const it = makeItem(id, { fir: true, ...o }); assert(addToGrid(p.stash, it)); } };

{ // Ty's case: three of the four things for a bunk.
  const p = fresh('Bunk'); put(p, 'smg-rattle'); put(p, 'helm-liner'); put(p, 'rig-canvas', 1, { fir: false });
  assert.match(addParts(p, 'crew', 'rig-canvas'), /raid-find/); assert.deepEqual(p.parts, {}, 'one that was bought does not count');
  const money = p.money;
  assert.equal(addParts(p, 'crew', 'smg-rattle'), null); assert.deepEqual(handedIn(p, 'crew'), { 'smg-rattle': 1 });
  assert.equal(p.money, money, 'no money until it is built'); assert(!p.stash.items.some((e) => e.item.id === 'smg-rattle'));
  assert.match(addParts(p, 'crew', 'smg-rattle'), /already/); assert.equal(addParts(p, 'crew'), null, 'everything there is');
  assert.deepEqual(stillNeeds(p, project('crew')), { 'rig-canvas': 1, 'bag-sling': 1 });
  assert.match(upgrade(p, 'crew'), /Needs 1 x/); assert(!buildable(p).has('crew'));
  assert(!needsOf(p).get('smg-rattle')?.some((n) => n.name === 'Bunk Room'), 'what is handed in is no longer wanted');
  assert(!itemUses(p, makeItem('smg-rattle')).some((r) => r.target === 'crew')); assert(itemUses(p, makeItem('bag-sling')).some((r) => r.target === 'crew'));
  saveProfile(p); assert.deepEqual(loadProfile(p.id).parts, p.parts);
  put(p, 'smg-rattle'); put(p, 'rig-canvas'); put(p, 'bag-sling'); assert(buildable(p).has('crew')); assert.equal(upgrade(p, 'crew'), null);
  assert.equal(foundInStash(p, 'smg-rattle'), 1, 'a second one is not taken'); assert.equal(p.parts.crew, undefined); assert.equal(p.stations.crew, 1);
}
{ // Never more than it asks for, from a stack, with a pile of two sizes.
  const p = fresh('Pile'); put(p, 'l-wires', 5); const had = foundInStash(p, 'l-wires');
  assert.equal(addParts(p, 'intel', 'l-wires'), null); assert.equal(foundInStash(p, 'l-wires'), had - 2);
  const row = supplies(project('intel').cost[0][1], (id) => foundInStash(p, id), handedIn(p, 'intel')).parts.find((q) => q.id === 'l-wires');
  assert.equal(row.done, 2); assert.equal(row.missing, 0);
}
{ // A gun with things on it is not the first to go.
  const p = fresh('Guns'); const good = makeItem('smg-rattle', { fir: true, condition: 1 }), poor = makeItem('smg-rattle', { fir: true, condition: 0.3 });
  assert(valueOf(good) > valueOf(poor)); addToGrid(p.stash, good); addToGrid(p.stash, poor); assert.equal(addParts(p, 'crew', 'smg-rattle'), null);
  assert(p.stash.items.some((e) => e.item.uid === good.uid));
}
{ // Something set aside is not spent.
  const p = fresh('Lock'); put(p, 'l-hose'); const uid = p.stash.items.at(-1).item.uid; assert.equal(logistics(p, { op: 'lockItem', uid }), null);
  assert.match(protect(p, { op: 'addParts', id: 'water' }, (q) => addParts(q, 'water')), /Unlock/); assert.deepEqual(p.parts, {}); assert(p.stash.items.some((e) => e.item.uid === uid));
}
{ // Saves: none at all, rubbish, too many, and parts for a level that has been built since.
  const p = fresh('Old'); delete p.parts; assert.deepEqual(mend(p).parts, {});
  p.parts = { crew: { 'smg-rattle': 9, 'l-tape': 3 }, nowhere: { x: 1 }, water: 'no', intel: { 'l-wires': -2, 'l-battery': 1.7 } };
  assert.deepEqual(mend(p).parts, { crew: { 'smg-rattle': 1 }, intel: { 'l-battery': 1 } });
  p.stations.crew = 3; assert.deepEqual(mend(p).parts, { intel: { 'l-battery': 1 } });
}
assert.equal(new Set(PROJECTS.map((s) => s.id)).size, STATIONS.length + CORNER.length);
{ // Each thing in the corner: three levels, each says something else, and only Roughnecks feel it.
  const p = fresh('Corner'), viper = JSON.stringify(perksOf(p)), seen = [JSON.stringify(perksOf(p, 'scav'))];
  const pin = HONORS.find((r) => r[4] && r[2]?.includes?.('station'));
  const marks = pin && pin[4](p);
  for (const s of CORNER) {
    assert.equal(s.cost.length, 3); assert.equal(s.text.length, 4); assert.equal(new Set(s.text).size, 4);
    for (const [money, needs] of s.cost) {
      for (const [id, n] of Object.entries(needs)) { assert(itemDef(id)); put(p, id, n); }
      const before = p.money; assert.equal(addParts(p, s.id), null); assert.deepEqual(stillNeeds(p, s), {}); assert.equal(upgrade(p, s.id), null); assert.equal(p.money, before - money);
      if (s.id !== 'rn-face') { seen.push(JSON.stringify(perksOf(p, 'scav'))); assert.equal(new Set(seen).size, seen.length); }
    }
    assert.match(upgrade(p, s.id), /good as it gets/); assert.match(addParts(p, s.id), /good as it gets/);
  }
  p.money = 5e6; assert.equal(JSON.stringify(perksOf(p)), viper, 'a Viper gets nothing from it'); if (pin) assert.equal(pin[4](p), marks);
  assert(perksOf(p, 'scav').search >= 0.75 && perksOf(p, 'scav').stamina >= 0.75, 'kept small');
  // Maren.
  const it = makeItem('l-kestrel', { fir: true }), plain = fresh('Plain'); assert.equal(canteenPrice(it, plain), Math.round(valueOf(it) * SCAVENGER.CANTEEN));
  assert.equal(canteenPrice(it, p), Math.round(valueOf(it) * canteenRate(p))); assert(canteenPrice(it, p) > canteenPrice(it, plain)); assert(canteenRate(p) <= 0.5);
  const tape = makeItem('l-tape'); p.haul = [tape]; const was = p.money, due = canteenPrice(tape, p); assert.equal(settleHaul(p, [], [tape.uid]), null); assert.equal(p.money, was + due);
  assert(mailQuote(p, it, true).price >= canteenPrice(it, p));
  // A raid with it, and what is in the pockets still lies inside them.
  for (const [who, role, size] of [[p, 'scav', [5, 3]], [plain, 'scav', [4, 2]], [p, 'pmc', null]]) for (let seed = 1; seed < 8; seed++) {
    const raid = createRaid('checkpoint', seed), q = joinRaid(raid, { send() {} }, who.name, { role, inv: role === 'pmc' ? structuredClone(who.inv) : null, perks: perksOf(who, role === 'scav' ? 'scav' : 'contractor') });
    const k = q.inv.pockets; if (size) assert.deepEqual([k.w, k.h], size); else assert.deepEqual([k.w, k.h], [who.inv.pockets.w, who.inv.pockets.h]);
    for (const e of k.items) assert(e.x < k.w && e.y < k.h); tickRaid(raid);
  }
}
{ // Wanted counts what is left.
  const p = fresh('Marks'); put(p, 'l-thread'); const it = p.stash.items.at(-1).item, for1 = () => wanted(p)(it).find((n) => n.name === 'Deep Pockets');
  assert.equal(for1()?.n, 3); assert.equal(addParts(p, 'rn-pockets', 'l-thread'), null); put(p, 'l-thread');
  assert.equal(needsOf(p).get('l-thread').find((n) => n.name === 'Deep Pockets').n, 2);
}
assert(everyItem);
console.log('Roughneck corner and parts: fine');
