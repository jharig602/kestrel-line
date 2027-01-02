// The ambush is somewhere people go, not in a corner where they start: a marked area with patrols round it, and a warning that says where.
import assert from 'node:assert/strict';
import { SIM, AMBUSH } from '../shared/tuning.js';
import { mapIds, loadMap } from '../shared/world/maps/index.js';
import { busyPlaces } from '../shared/world/busy.js';
import { makeInventory } from '../shared/items/inventory.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { stepIncidents, clearIncident } from '../server/incidents.js';
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); let fromStart = [], round = 0, raids = 0, moved = 0, sent = 0;
for (const id of mapIds()) {
  const map = loadMap(id), places = busyPlaces(map); assert(places.length >= 4, `${id} has somewhere to go`);
  for (const q of places) assert(q.finds >= 3 && q.start > (id === 'tram' ? 14 : 25), `${id}: ${q.name} is ${q.start} m from a start`);
  const names = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    const raid = createRaid(id, 900 + seed, { populate: true, events: true }), log = [], p = joinRaid(raid, { id: 1, send: (m) => log.push(m) }, 'Goer', { inv: makeInventory(), profileId: 'goer' });
    p.actor.untouchable = true; for (let k = 0; k < 60; k++) tickRaid(raid);
    const at = raid.world.tick / SIM.HZ + 30.5, bag = {}; raid.queue = [{ kind: 'ambush', at, until: at + AMBUSH.LASTS, seed: seed * 77 }];
    const drop = (r, item, x, y, z) => { const k = 'pack' + seed; r.ground.set(k, { id: k, item, x, y, z }); return k; };
    stepIncidents(raid, () => {}); raid.world.tick += SIM.HZ; stepIncidents(raid, drop);
    const said = log.findLast((m) => / in 30 seconds/.test(m.text || '')); assert(said, 'a warning'); const area = raid.queue[0].area; assert(said.text.includes(area.name), said.text);
    raid.world.tick += 30 * SIM.HZ; stepIncidents(raid, drop);
    const e = raid.incident; assert.equal(e.kind, 'ambush'); names.add(area.name);
    assert(gap(e.point, e.area) < 9 && e.text.includes(area.name)); assert.deepEqual(log.findLast((m) => m.incident).incident.area, e.area); assert.equal(e.area.r, AMBUSH.AREA);
    fromStart.push(Math.min(...map.spawns.map((s) => gap(s, e.point)))); assert(gap(e.point, p.actor) > 24, 'not on top of anybody');
    const camping = raid.bots.filter((b) => b.state === 'camp' && b.watch && b.watch.x === e.point.x); sent += camping.length; assert(camping.length <= AMBUSH.TEAMS);
    // They get there, and there they stay.
    for (let k = 0; k < 70 * SIM.HZ && raid.incident; k++) { tickRaid(raid); if (p.over) break; }
    raids++; const there = raid.bots.filter((b) => b.actor.alive && gap(b.actor, e.point) < AMBUSH.AREA + 4).length; if (there) round++;
    if (raid.incident) clearIncident(raid);
  }
  assert(names.size >= 2, `${id}: not always the same one`);
}
fromStart.sort((a, b) => a - b); assert(fromStart[0] > 18); assert(sent >= raids, 'somebody comes'); assert(round > raids * 0.6, `${round} of ${raids}`);
console.log(`${raids} ambushes, ${fromStart[raids >> 1].toFixed(0)} m from the nearest start (never under ${fromStart[0].toFixed(0)}), ${(sent / raids).toFixed(1)} teams sent, somebody waiting there in ${round} of them.`);
