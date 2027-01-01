// The Intelligence Office looks for one thing in the next raid: what it costs, what it says at each level, and that it changes nothing about what there is.
import assert from 'node:assert/strict';
import { SIM, TRACE, rung } from '../shared/tuning.js';
import { SIGHTINGS } from '../shared/data/sightings.js';
import { traceable, tracePrice, logOf } from '../shared/data/dispatch.js';
import { mapIds } from '../shared/world/maps/index.js';
import { itemDef, hasItem } from '../shared/items/registry.js';
import { makeInventory, takeItem, addToGrid } from '../shared/items/inventory.js';
import { S2C } from '../shared/net/protocol.js';
import { createRaid, joinRaid, leaveRaid } from '../server/raid.js';
import { stepStay } from '../server/stay.js';
import { lookFor, decide, rollBox } from '../server/trace.js';
import { makeRng } from '../shared/core/rng.js';
import { newProfile, useStore } from '../server/profiles.js';
import { hello, ask } from '../server/session.js';
import { logistics } from '../server/logistics.js';

// Ordering it.
const p = newProfile('Asker'), want = (op, id, price) => logistics(p, { op, id, price }), plain = 'l-tape', rare = Object.keys(SIGHTINGS).find((id) => itemDef(id).rarity === 3); p.money = 1e6;
assert(want('trace', plain, tracePrice(plain)), 'no office'); p.stations.intel = 1;
assert(want('trace', rare, tracePrice(rare)), 'too rare for the first level'); assert(want('trace', plain, 1), 'another price'); assert(want('trace', 'nothing', 1)); assert(want('trace', '__proto__', 1));
assert.equal(want('trace', plain, tracePrice(plain)), null); assert.equal(p.money, 1e6 - tracePrice(plain)); assert(want('trace', plain, tracePrice(plain)), 'twice'); assert(want('trace', 'l-screws', tracePrice('l-screws')), 'one at a time');
assert.deepEqual(logOf(p).trace, [{ id: plain, paid: tracePrice(plain) }]); p.logistics.trace[0].paid = 9e9; assert.deepEqual(logOf(p).trace, [], 'money nobody paid'); p.logistics.trace = [{ id: plain, paid: tracePrice(plain) }];
assert.equal(want('untrace', plain), null); assert.equal(p.money, 1e6); assert(want('untrace', plain));
p.stations.intel = 4; assert.equal(want('trace', plain, tracePrice(plain)), null); assert.equal(want('trace', rare, tracePrice(rare)), null); assert(want('trace', 'l-screws', tracePrice('l-screws')));
for (const [id, [map, n]] of Object.entries(SIGHTINGS)) { assert(hasItem(id), id); assert(mapIds().includes(map)); assert(n > 0 && n <= 100); assert(tracePrice(id) > 0 && !itemDef(id).evidence); }
for (let n = 1; n < 6; n++) assert(Object.keys(SIGHTINGS).filter((id) => traceable(id, n)).length >= Object.keys(SIGHTINGS).filter((id) => traceable(id, n - 1)).length);

// Out there.
const enter = (raid, id, squad = null) => { const log = []; return joinRaid(raid, { id, log, send(m) { log.push(m); } }, 'Goer' + id, { role: 'pmc', squad, inv: makeInventory(), profileId: 'x' + id, raidRef: raid }); };
const rows = (q) => (q.conn.log.filter((m) => m.stay).at(-1)?.stay || []).filter((r) => r.id.startsWith('trace')), words = (q) => q.conn.log.filter((m) => m.t === S2C.NOTE && m.text).map((m) => m.text), at = (raid, s) => { raid.world.tick = Math.round(s * SIM.HZ); stepStay(raid); };
for (const [k, id] of mapIds().entries()) for (const level of [1, 2, 3]) {
  const raid = createRaid(id, 31 * (k + 1), { populate: true }), a = enter(raid, 1, 'aa'), b = enter(raid, 2, 'aa'), o = enter(raid, 3, 'bb'), wanted = ['l-tape', 'l-screws', 'med-bandage', 'l-matches'].filter((w) => SIGHTINGS[w]);
  const found = lookFor(raid, a, [...wanted, 'st-nobody'], level); assert(!found.at(-1)); assert(found.some(Boolean), id); raid.traces.pop();
  at(raid, 1); assert.equal(rows(a).length, 0); at(raid, TRACE.TELL + 1); assert.equal(rows(a).length, found.filter(Boolean).length); assert.equal(rows(b).length, rows(a).length); assert.equal(rows(o).length, 0); assert(words(a).some((w) => /On your map/.test(w)));
  for (const t of raid.traces.filter((q) => q.found)) {
    const r = rows(a).find((q) => q.id === 'trace/' + t.n), c = raid.containers.get(t.box), zone = r.zone && raid.map.zones.find((z) => z.id === r.zone); assert(r.zone ? zone : r.at);
    if (level === 3) { assert(c ? r.box === c.id && c.planned.items.some((e) => e.item.uid === t.uid) : raid.ground.has(t.box)); assert.equal(r.at.x, t.x); } else { assert(!r.box, 'the box is for the third level'); if (r.at) assert(Math.hypot(r.at.x - t.x, r.at.y - t.y) <= TRACE.NEAR[1]); }
    assert(level > 1 || !JSON.stringify(r).includes(t.place) || t.place === 'the open ground');
  }
  // One is taken by somebody else, one by a teammate.
  const [x, y] = raid.traces.filter((q) => q.found && raid.containers.has(q.box)); if (!y) continue; const grab = (t) => takeItem({ loot: raid.containers.get(t.box).planned }, t.uid);
  Object.assign(a.actor, { x: -99, y: -99 }); Object.assign(b.actor, { x: -99, y: -99 }); grab(x); at(raid, 6); assert.match(rows(a).find((q) => q.id === 'trace/' + x.n).text, /taken/);
  addToGrid(b.inv.pockets, grab(y)); at(raid, 7); assert(!rows(a).some((q) => q.id === 'trace/' + y.n)); assert(words(a).some((w) => / found$/.test(w)));
}
// The same odds: as much in all in boxes decided beforehand as in boxes decided when they are opened.
{
  let before = 0, after = 0; const raid = createRaid('mill', 5), twin = createRaid('mill', 5); decide(raid); decide(twin); const ids = (r) => [...r.containers.values()].map((c) => c.planned.items.map((e) => e.item.id).join()).join('|'); assert.equal(ids(raid), ids(twin), 'the same raid, the same boxes');
  for (let s = 0; s < 12; s++) { const r = createRaid('mill', 900 + s), rng = makeRng(s + 1); decide(r); for (const c of r.containers.values()) { before += c.planned.items.length; after += rollBox(r, c, rng).items.length; } }
  assert(Math.abs(before / after - 1) < 0.05, `${before} and ${after}`);
}
// The whole way: ordered in the menu, only asking changes nothing, a Weasel raid does not use it, and the money is back for what is not there.
{
  useStore({ read: () => null, write: () => {} }); const c = { id: 9, rtt: 0, send() {}, close() {} }; hello(c, { name: 'Asker' }); const q = c.profile; q.stations.intel = 4; q.money = 5e6;
  const odd = Object.keys(SIGHTINGS).filter((id) => SIGHTINGS[id][0] !== 'checkpoint').sort((x, y) => SIGHTINGS[x][1] - SIGHTINGS[y][1])[0];
  const go = (role, more = {}) => ask(c, { op: 'deploy', role, map: 'checkpoint', i: 1, ...more }), out = () => { leaveRaid(c.raid, c); c.raid = null; }, order = (id) => ask(c, { op: 'trace', id, price: tracePrice(id), i: 1 });
  order(plain); order(odd); const spent = q.money; assert.equal(spent, 5e6 - tracePrice(plain) - tracePrice(odd)); assert.equal(q.logistics.trace.length, 2);
  go('pmc', { ask: true }); assert.equal(q.logistics.trace.length, 2); q.scav.at = 0; go('scav'); assert(c.raid); assert(!c.raid.traces); assert.equal(q.logistics.trace.length, 2); out();
  const had = q.money; go('pmc'); assert(c.raid); assert.equal(q.logistics.trace.length, 0); const t = c.raid.traces; assert.deepEqual(t.map((k) => k.id), [plain, odd]); assert(t[0].found);
  assert.equal(q.money - had, t[1].found ? 0 : Math.round(tracePrice(odd) * TRACE.BACK)); out(); go('pmc'); assert(!c.raid.traces, 'for one raid only');
}
console.log(Object.keys(SIGHTINGS).length, 'things can be looked for');
