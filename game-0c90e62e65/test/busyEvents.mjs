// Supply drops, convoys and uplinks happen where people go and not beside a start; outside, reachable, named, and a convoy's two stops are two places.
import assert from 'node:assert/strict';
import { mapIds } from '../shared/world/maps/index.js';
import { busyPlaces } from '../shared/world/busy.js';
import { makeInventory } from '../shared/items/inventory.js';
import { createRaid, joinRaid } from '../server/raid.js';
import { startIncident, clearIncident } from '../server/incidents.js';
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); let starts = [], n = 0, indoors = 0;
for (const id of mapIds()) for (const role of ['pmc', 'scav']) {
  const raid = createRaid(id, 71), map = raid.map, places = busyPlaces(map), seen = new Set(), p = joinRaid(raid, { id: 1, send() {} }, 'Goer', { role, inv: makeInventory(), profileId: 'g' });
  const near = (q) => Math.min(...places.map((r) => gap(r, q))), roofed = (q) => map.zones.some((r) => !r.z && r.furnish && !r.openAir && q.x >= r.x0 && q.x < r.x1 + 1 && q.y >= r.y0 && q.y < r.y1 + 1);
  for (const kind of ['drop', 'convoy', 'hold']) for (let seed = 1; seed <= 8; seed++) {
    startIncident(raid, { kind, seed: seed * 31, at: 0, until: 300 }, (r, item, x, y, z) => { r.ground.set('k', { id: 'k', item, x, y, z }); return 'k'; }); const e = raid.incident; assert.equal(e.kind, kind);
    for (const q of [e.point, e.next].filter(Boolean)) { n++; starts.push(Math.min(...map.spawns.map((s) => gap(s, q)))); if (roofed(q)) indoors++; assert(near(q) < (id === 'tram' ? 40 : 26), `${id} ${role} ${kind}: ${near(q).toFixed(0)} m from anywhere`); }
    if (kind === 'convoy') assert(gap(e.point, e.next) > 10, 'two stops'); assert(places.some((q) => e.text.includes(q.name)), e.text); seen.add(places.find((q) => e.text.includes(q.name)).name); clearIncident(raid);
  }
  if (role === 'pmc') assert(seen.size >= 2, `${id}: not always the same place`);
}
starts.sort((a, b) => a - b); assert(starts[n >> 1] > 30); assert(starts[0] > 10); assert(indoors < n * 0.25, `${indoors} of ${n} under a roof`);
console.log(`${n} places, ${starts[n >> 1].toFixed(0)} m from the nearest start as a rule and never under ${starts[0].toFixed(0)}, ${indoors} of them under a roof.`); process.exit(0);
