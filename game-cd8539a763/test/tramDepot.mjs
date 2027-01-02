// The Tram Depot: every room, tram, box, exit and start can be walked to, nobody starts next to a boss, and it is the small early map it is meant to be.
import assert from 'node:assert/strict';
import { loadMap, mapDef } from '../shared/world/maps/index.js';
import { navFor, indexOf, findPath } from '../shared/world/nav.js';
import { exitsFor, createRaid } from '../server/raid.js';
import { districtJobs as jobs } from '../shared/data/districtJobs.js';
const m = loadMap('tram'), nav = navFor(m), from = { ...m.spawns[0], z: 0 };
const main = (x, y, z) => nav.main[indexOf(nav, x, y, z)];
assert.equal(m.light, 'dark'); assert.equal(mapDef('tram').minutes, 12); assert.equal(m.floors.length, 3); assert.equal(m.basement, 2);
for (const q of m.zones) {
  let free = 0, stood = 0;
  for (let y = q.y0 + 1; y < q.y1; y++) for (let x = q.x0 + 1; x < q.x1; x++) if (!m.floors[q.z || 0].walls.cells[y * m.w + x] && main(x + 0.5, y + 0.5, q.z || 0)) stood++; else free++;
  assert(stood > 6, `${q.name}: ${stood} places to stand, ${free} not`);
}
for (const to of [...m.extracts, ...m.spawns]) assert(to === m.spawns[0] || findPath(nav, from, { x: to.x, y: to.y, z: to.z || 0 })?.length, to.id || to.name);
for (const s of m.spawns) {
  const out = exitsFor(m, s.x, s.y); assert(out.length >= 3 && out.filter((e) => !e.require).length >= 2, s.name + ' needs two ways out with no conditions');
  for (const a of m.haunts) if (a.floors.includes(0)) assert(Math.hypot(Math.max(a.x0 - s.x, 0, s.x - a.x1 - 1), Math.max(a.y0 - s.y, 0, s.y - a.y1 - 1)) >= 12, s.name + ' starts beside the boss');
}
assert.equal(m.land.trams.length, 6); assert(m.land.trams.every((t) => m.zones.some((q) => q.id === 'tram-' + t.n)));
const here = jobs.filter((q) => q.goals.some((g) => g.map === 'tram')); assert.equal(here.length, 6);
for (const q of here) for (const g of q.goals) if (g.map === 'tram' && g.zone) assert(m.zones.some((z) => z.id === g.zone), q.id + ' ' + g.zone);
let boss = 0; for (let seed = 1; seed <= 60; seed++) {
  const r = createRaid('tram', seed, { populate: true }), by = (k) => r.bots.filter((b) => b.kind === k).length;
  assert(by('contractor') >= 2 && by('contractor') <= 4 && by('scav') === 3 && by('boss') <= 1); boss += by('boss'); if (!by('boss')) assert.equal(by('guard'), 0);
}
assert(boss > 15 && boss < 40, `the Motorman is in about 45 raids of a hundred: ${boss} of 60`);
console.log('Tram Depot:', m.zones.length, 'rooms,', m.containers.length, 'boxes,', boss, 'of 60 raids with the Motorman.');
