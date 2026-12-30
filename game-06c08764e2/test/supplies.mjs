// The supply report: every place it can name can be finished, by the whole squad, once, and somebody who got there first does not spoil it.
import assert from 'node:assert/strict';
import { SIM, ACTION, SUPPLY_REPORT } from '../shared/tuning.js';
import { mapIds } from '../shared/world/maps/index.js';
import { inSector } from '../shared/world/sector.js';
import { sectorNav, indexOf, pointOf } from '../shared/world/nav.js';
import { canTouch } from '../shared/sim/vision.js';
import { makeInventory } from '../shared/items/inventory.js';
import { restockedAreas } from '../server/loot.js';
import { createRaid, joinRaid, rejoin, raidAsk, tickRaid } from '../server/raid.js';
import { activityOrders, focusFor } from '../client/ui/raidOrders.js';

const socket = (id) => ({ id, log: [], send(m) { this.log.push(m); } });
const join = (r, id = 1, squad = null, role = 'pmc') => joinRaid(r, socket(id), 'Runner ' + id, { inv: role === 'pmc' ? makeInventory() : null, squad, role, profileId: 'user' + id });
const hello = (p) => p.conn.log.findLast((m) => m.restocked)?.restocked, notes = (p) => p.conn.log.filter((m) => m.supply);
/** Stands next to it and searches it, as anybody would. */
function search(r, p, id) {
  const c = r.containers.get(id), nav = sectorNav(r.map, p.actor.sector); let at = null;
  for (let dy = -2; dy <= 2 && !at; dy++) for (let dx = -2; dx <= 2 && !at; dx++) { const i = indexOf(nav, c.x + dx, c.y + dy, c.z), q = nav.main[i] && pointOf(nav, i); if (q && canTouch(r.map, q, c, ACTION.REACH)) at = q; }
  assert(at, `${r.mapId} ${id} can be reached`); Object.assign(p.actor, { x: at.x, y: at.y, z: at.z, vx: 0, vy: 0 });
  raidAsk(r, p.conn, { op: 'close' }); assert.equal(raidAsk(r, p.conn, { op: 'search', id }) ?? null, null, `${r.mapId} ${id}`);
  for (let i = 0; i < 12 * SIM.HZ && p.action; i++) { p.actor.health.alive = true; tickRaid(r); } assert.equal(p.action, null);
}

let places = 0;
for (const map of mapIds()) for (const [seed, role] of [[3, 'pmc'], [11, 'scav'], [29, 'pmc']]) {
  const r = createRaid(map, seed), p = join(r, 1, null, role), { areas, boxes } = restockedAreas(r.map, r.seed), list = hello(p);
  assert.deepEqual(list.map((x) => x.id), areas.filter((z) => inSector(p.actor.sector, { x: z.x1, y: z.y1 })).map((z) => z.id));
  for (const row of list) {
    assert(row.have === 0 && row.n >= 2); const mine = [...boxes].filter(([, z]) => z === row.id).map(([id]) => id), xp = p.stats.xp; let paid = 0;
    mine.forEach((id, k) => { search(r, p, id); const m = notes(p).at(-1); assert.equal(m.supply.find((x) => x.id === row.id).have, k + 1); assert.equal(!!m.objective, k + 1 === mine.length); if (m.objective) paid++; });
    assert.equal(paid, 1); assert(p.stats.xp >= xp + SUPPLY_REPORT.XP); places++;
  }
}
assert(places > 20);

// A squad finds them together. Strangers do not help, and do not spoil it.
let seed = 1; while (!restockedAreas(createRaid('checkpoint', seed).map, seed).areas.some((z) => z.id === 'print')) seed++;
const r = createRaid('checkpoint', seed), a = join(r, 1, 'amber'), b = join(r, 2, 'amber'), other = join(r, 3, 'blue'), print = [...restockedAreas(r.map, r.seed).boxes].filter(([, z]) => z === 'print').map(([id]) => id);
assert.equal(print.length,hello(a).find(x=>x.id==='print').n);
assert(print.length>=2 && print.length<=3,'rotating report matches the available stores'); const have = (p) => notes(p).at(-1)?.supply.find((x) => x.id === 'print').have ?? 0;
search(r, other, print[0]); r.containers.get(print[0]).grid.items.length = 0; assert.equal(have(a), 0); assert.equal(have(other), 1);
search(r, a, print[0]); assert.equal(have(a), 1); assert.equal(have(b), 1);
search(r, b, print[0]); assert.equal(have(b), 1, 'the same one twice is one'); const before = [a.stats.xp, b.stats.xp];
for (const id of print.slice(1)) search(r,b,id);
assert.equal(have(a),print.length); assert(a.stats.xp - before[0] >= SUPPLY_REPORT.XP && b.stats.xp - before[1] >= SUPPLY_REPORT.XP, 'both are paid'); assert.equal(have(other), 1);
const late = join(r, 4, 'amber'); assert.equal(hello(late).find((x) => x.id === 'print').have, print.length, 'somebody who comes later sees what is done');

// On the list: how many, then gone.
const zone = r.map.zones.find((z) => z.id === 'print'), [row] = activityOrders([], null, [], [{ ...zone, have: 2, n: 3 }]);
assert.equal(row.count, '2 of 3 found'); assert.equal(focusFor(r.map, row).id, 'restock/print');
console.log(`Supply report: ${places} places finished, alone and together`); process.exit(0);
