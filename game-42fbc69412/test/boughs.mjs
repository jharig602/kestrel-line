// Trees help hide people, by the line at eye level: behind the low boughs of a pine you are hidden, under a leafy crown you are not.
import assert from 'node:assert/strict';
import { loadMap } from '../shared/world/maps/index.js';
import { boughsOf, treeAt, tucked } from '../shared/world/boughs.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { lineOfSight, circleFits } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { ITEMS } from '../shared/items/registry.js';
import { BOUGHS, BODY } from '../shared/tuning.js';
import { readFileSync } from 'node:fs';

const body = (x, y, more) => ({ x, y, z: 0, aim: 0, alive: true, stance: 2, vx: 0, vy: 0, weapon: { sinceShot: 60 }, ...more });
const part = (f) => Object.values(ITEMS).find(f).id, red = part((d) => d.slot === 'laser' && !d.ir), ir = part((d) => d.slot === 'laser' && d.ir), torch = part((d) => d.slot === 'light' && !d.ir);
const counts = {};
let checked = 0;
for (const id of ['blackpine', 'resort', 'mill', 'relay', 'quarry', 'checkpoint', 'freight', 'tunnels']) {
  const map = loadMap(id), grid = map.floors[0].walls, all = boughsOf(map); counts[id] = [...all.values()].filter((b) => !b[3]).length;
  for (const [x, y, reach, low] of all.values()) {
    const off = low ? 0.5 : 0.62, them = (more) => body(x + off, y, more), me = body(x - 9, y);
    if (!circleFits(grid, x + off, y, BODY.RADIUS) || !circleFits(grid, me.x, y, BODY.RADIUS) || !lineOfSight(grid, me.x, y, x + off, y)) continue;
    const near = [...all.values()].some((b) => b[0] !== x && Math.hypot(b[0] - x - off, b[1] - y) < 2.6); if (near) continue; // on its own, so the sides are clear
    checked++;
    const see = (who, from = me) => visibilityOf(map, from, who) !== SEEN.NONE;
    assert.equal(see(them()), low, `${id} ${x},${y}: standing behind it`);
    assert.equal(see(them({ stance: 1 })), false, 'crouched behind it');
    assert(see(them({ stance: 1, vx: 2.6 })), 'walking shakes it');
    assert(see(them({ stance: 1, weapon: { sinceShot: 0.5 } })), 'a shot gives them away');
    assert.equal(see(them({ stance: 1, aiming: true })), false, 'raising a gun does not');
    const gun = (mods, more) => them({ stance: 1, weapon: { sinceShot: 60, mods }, ...more }), night = { ...me, nvg: true };
    assert(see(gun({ laser: { id: red } })), 'a laser does'); assert.equal(see(gun({ light: { id: torch } })), false, 'a lamp they are not aiming with is out');
    assert(see(gun({ light: { id: torch } }, { aiming: true })), 'aiming with a lamp does');
    assert.equal(see(gun({ laser: { id: ir } })), false, 'infrared not to the naked eye'); assert(see(gun({ laser: { id: ir } }), night), 'but through night vision');
    const out = gun({ laser: { id: red }, light: { id: torch } }, { aiming: true }); out.weapon.dark = true; assert.equal(see(out), false, 'switched off, nothing shows');
    assert(see(them({ stance: 1 }), body(x - BOUGHS.NEAR + 1, y)), 'close to, you see in between');
    assert(!tucked(map, x + 9, y, them({ stance: 1 })) && !tucked(map, x + off, y + 9, them({ stance: 1 })), 'from behind and from the side they show');
    assert(!tucked(map, me.x, y, them({ alive: false })), 'a body on the ground stays where it was seen');
    assert(visibilityOf(map, me, them(), true) !== SEEN.NONE, 'one of your own');
    assert(!tucked(map, me.x, y, body(x + reach + 0.4, y)), 'a step further back is out in the open');
  }
}
assert(checked > 60, `${checked} trees and clumps with room round them`);
assert(counts.blackpine > 300 && counts.resort > 100 && counts.mill > 30 && counts.relay > 30, JSON.stringify(counts));
assert.equal(counts.checkpoint + counts.freight + counts.tunnels, 0, 'broad-leaved trees and pillars hide nobody');
const m = loadMap('blackpine'), f = m.floors[0], kinds = {};
f.walls.cells.forEach((c, i) => { if (c === MAT.TREE) { const k = treeAt(m, i % f.w, Math.floor(i / f.w)).kind; kinds[k] = (kinds[k] || 0) + 1; } });
assert(kinds.fir && kinds.birch && kinds.scar, JSON.stringify(kinds));
// One answer for the picture and for the rule.
assert(/treeAt\(map,x,y\)\.kind/.test(readFileSync(new URL('../client/render/level.js', import.meta.url), 'utf8')) && /wildKind\(x, y\)/.test(readFileSync(new URL('../client/render/wild.js', import.meta.url), 'utf8')));
console.log(`Low boughs hide, crowns do not: ${checked} places checked.`, JSON.stringify(counts));
