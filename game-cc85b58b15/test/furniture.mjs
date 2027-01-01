// If it looks like something would be in it, you can look: racks, shelves, desks, beds, tables. And nothing else on the map moves because of it.
import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { handleOf } from '../shared/world/furniture.js';
import { canTouch } from '../shared/sim/vision.js';
import { fillFurniture } from '../server/furnishings.js';
import { itemDef } from '../shared/items/registry.js';
import { useStore } from '../server/profiles.js';
import { hello, ask } from '../server/session.js';
import { tickRaid } from '../server/raid.js';
import { ACTION, SIM } from '../shared/tuning.js';

let pieces = 0; const kinds = {};
for (const id of mapIds()) {
  const map = loadMap(id), ids = new Set(map.containers.map((c) => c.id)); assert(map.furniture.length + map.containers.filter((c) => c.host).length > 15, id);
  for (const c of map.furniture) {
    pieces++; (kinds[c.goods] ||= []).push(c); assert(!ids.has(c.id)); ids.add(c.id); assert(c.name && !/undefined/.test(c.name));
    const cells = map.floors[c.z].walls.cells; let reach = false;
    for (let y = c.y0 - 1; y <= c.y1; y++) for (let x = c.x0 - 1; x <= c.x1; x++) { const a = { x: x + 0.5, y: y + 0.5, z: c.z }; if (!cells[y * map.w + x] && canTouch(map, a, handleOf(c, a), ACTION.REACH)) reach = true; }
    assert(reach, `${id} ${c.name} at ${c.x},${c.y} can be reached`);
  }
}
// The same for everybody in a raid, different in the next, and what belongs there.
const one = kinds.food[0], all = (c, n) => Array.from({ length: n }, (_, s) => fillFurniture(c, s * 7919 + 1, 'checkpoint').items.map((e) => itemDef(e.item.id)));
assert.deepEqual(fillFurniture(one, 5, 'mill').items.map((e) => e.item.id), fillFurniture(one, 5, 'mill').items.map((e) => e.item.id));
const food = all(one, 400), had = food.flat(); assert(had.filter((d) => d.tag === 'food').length > had.length * 0.7, 'food where the food is'); assert(food.filter((l) => !l.length).length > 100, 'and often nothing');
for (const k in kinds) for (const d of all(kinds[k][0], 200).flat()) assert(d.rarity < 3 && !['weapon', 'body', 'helmet'].includes(d.type), `${d.id} in ${k}`);

// Through a real session, from either end of something long.
useStore({ read: () => null, write: () => {} }); const sent = [], conn = { id: 1, rtt: 0, send(m) { sent.push(m); }, close() {} }; hello(conn, { name: 'A' });
ask(conn, { op: 'deploy', map: 'checkpoint' }); const raid = conn.raid, me = raid.players.get(conn.id); for (const b of raid.bots.splice(0)) raid.drivers.delete(b.actor.id);
const map = raid.map, long = map.furniture.find((c) => c.x1 - c.x0 >= 3 && !map.floors[c.z].walls.cells[Math.min(c.y1, map.h - 1) * map.w + c.x0] && !map.floors[c.z].walls.cells[c.y1 * map.w + c.x1 - 1]); assert(long, 'something long');
for (const x of [long.x0 + 0.5, long.x1 - 0.5]) {
  Object.assign(me.actor, { x, y: long.y1 + 0.45, z: long.z, vx: 0, vy: 0 }); sent.length = 0; ask(conn, { op: 'search', id: long.id });
  for (let i = 0; i < SIM.HZ * 3; i++) tickRaid(raid);
  const open = sent.filter((m) => m.id === long.id && m.grid).at(-1); assert(open && open.name === long.name, `opened at ${x}: ${JSON.stringify(sent.filter((m) => m.err)).slice(0, 200)}`); ask(conn, { op: 'close' });
}
assert.equal(me.stats.opened, 1, 'and it counts once');
console.log(`Furniture passed: ${pieces} pieces on ${mapIds().length} maps, ${Object.keys(kinds).length} kinds of contents`);
// What stood in the corners is in the furniture, still worth what it was, and nobody finds a box there any more.
{
  let inside = 0; for (const id of mapIds()) {
    const map = loadMap(id), taken = new Set(map.furniture.map((c) => c.id));
    for (const c of map.containers) if (c.host) { inside++; assert(c.x1 > c.x0 && !taken.has(c.host), 'one thing in one place'); taken.add(c.host); assert(!['Supply Crate', 'Ammunition Box', 'Locker', 'Tool Chest', 'Medical Box', 'Filing Cabinet'].includes(c.name)); }
  }
  assert(inside > 230); console.log(`${inside} boxes went into the furniture`);
}
