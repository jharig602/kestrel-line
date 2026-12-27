import { longRaids, extendDistrict, finishDistrict, regions } from './longRaids.js';
import { placeSites } from './sites.js';
import { installBorder } from '../border.js';
import { clearDoors } from '../doorways.js';
import { contours } from './contours.js';
import { siteExits } from '../exfils.js';
/**
 * The map registry. Both the server (to host a raid) and the client (to draw one) ask
 * here by id; nothing constructs a map any other way.
 *
 * Maps are stored as ASCII - one grid per storey - and compiled to floors on demand. The
 * compiled result is cached because building one allocates typed arrays, and a client that
 * recompiled per frame would churn the heap for no reason.
 */

import { circleFits, castRay } from '../../sim/grid.js';
import { DECK, deckAt } from '../../sim/deck.js';
import { compileMap } from '../floors.js';
import { BODY, MOVE, SIM, RAID } from '../../tuning.js';
import { checkpoint } from './checkpoint.js';
import { resort } from './resort.js';
import { tunnels } from './tunnels.js';

import { freight, relay, extendEast } from './north.js';

import { withBasement } from './basements.js';
import { expand } from './districts.js';
import { outerDistrict } from './outer.js';

import { quarry } from './quarry.js';
import { millrace } from './millrace.js';
import { reserve } from './blackpine.js';
import { landscape } from './landscape.js';

const DEFS = [extendEast(checkpoint), freight, extendEast(resort), relay, extendEast(tunnels)].map(expand).map(withBasement).map(outerDistrict);
// An optional side trip after Freight. It adds no job gate to the hotel.
DEFS.splice(2,0,withBasement(reserve()));
for(const [i,def] of DEFS.entries()) DEFS[i]=contours(landscape(siteExits(def)));

// Millrace is drawn at final scale, including its river and both banks.
DEFS.splice(2,0,landscape(withBasement(millrace())));

DEFS.splice(5,0,landscape(withBasement(quarry())));

for(const [id,sites] of Object.entries({
  freight:[[196,44],[196,50],[197,52]], mill:[[84,68],[88,75]], blackpine:[[105,92],[107,98]],
  quarry:[[92,42],[92,50],[92,46]], relay:[[62,37],[65,29],[58,31],[66,45]]
})) DEFS.find(m=>m.id===id).posts=sites.map(([x,y])=>({role:'guard',x:x+.5,y:y+.5,z:0}));

for (const def of DEFS) placeSites(def);

const cache = new Map();
if(longRaids) for(const def of DEFS)def.minutes=regions[def.id][2];

export function mapIds() { return DEFS.map((d) => d.id); }

export function mapDef(id) { return DEFS.find((d) => d.id === id) || null; }

/**
 * Compile a map definition into the object the sim uses: floors plus everything the raid
 * needs to place people and let them leave.
 */
export function loadMap(id) {
  if (cache.has(id)) return cache.get(id);

  const def = mapDef(id);
  if (!def) throw new Error(`unknown map: ${id}`);

  const core = compileMap(def);
  core.floors.forEach((f,z)=>clearDoors(def,f,z));
  let map=core;
  if(longRaids){
    const district=extendDistrict(def,core);
    map=compileMap(district);
    // Both floors must agree on moved quest boxes, including their original IDs.
    map.floors.forEach((f,z)=>{
      const src=core.floors[z];
      for(const c of src.containers){
        const old=f.containers.find(q=>q.id===c.id);
        if(c.x===old.x&&c.y===old.y) continue;
        const at=q=>Math.floor(q.y)*f.w+Math.floor(q.x);
        f.walls.cells[at(c)]=f.walls.cells[at(old)];
        f.walls.cells[at(old)]=0;
        Object.assign(old,c);
      }
    });
    map.active=district.active;
    map.core=core;
    finishDistrict(map,district);
    // Large levels are loaded on demand. Let the previous one go once
    // its raid ends instead of retaining every navigation graph forever.
    cache.clear();
  }
  installBorder(map);
  map.durationTicks = Math.round((def.minutes ? def.minutes * 60 : RAID.DURATION) * SIM.HZ);
  cache.set(id, map);
  return map;
}

/**
 * Pick a legal body position inside a spawn group.
 *
 * Spawn groups are hand-placed in open ground, but a body has a radius and a group has a
 * scatter radius, so the naive "centre plus random offset" lands people inside walls. This
 * walks outward from the centre and takes the first spot that actually fits, and falls
 * back to the exact centre so a raid can never fail to start.
 */
export function spawnPointIn(map, group, rng) {
  const z = group.z || 0;
  const floor = map.floors[z];

  for (let attempt = 0; attempt < 40; attempt++) {
    const t = attempt / 40;
    const r = group.radius * t;
    const a = rng.next() * Math.PI * 2;
    const x = group.x + Math.cos(a) * r;
    const y = group.y + Math.sin(a) * r;
    // On an upper storey "fits" also means "there is a floor here" - otherwise a scatter
    // can drop somebody into thin air over the storey below.
    if (circleFits(floor.walls, x, y, BODY.RADIUS) && standable(map, x, y, z)) return [x, y, z];
  }
  return [group.x, group.y, z];
}

/**
 * Is there floor under this body?
 *
 * Checks the tiles the body actually overlaps, not just its centre - a body straddling a
 * balcony edge is half over a drop, and letting it stand there would put it visibly
 * hovering in the isometric view at M5.
 */
export function standable(map, x, y, z) {
  const floor = map.floors[z];
  if (!floor) return false;
  const r = BODY.RADIUS;
  for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) {
    for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) {
      // Only tiles the body's circle really overlaps.
      const cx = Math.max(tx, Math.min(x, tx + 1));
      const cy = Math.max(ty, Math.min(y, ty + 1));
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
      if (deckAt(floor, tx, ty) === DECK.NONE) return false;
    }
  }
  return true;
}

/**
 * The stair you could take from here, as { x, y, dir }, or null. Standing beside one counts:
 * a stair is one tile, and having to find the middle of it in a fight is not a skill.
 */
export function stairNear(map, x, y, z) {
  const floor = map.floors[z]; let best = null, near = MOVE.STAIR_REACH;
  if (!floor) return null;
  for (let ty = Math.floor(y) - 1; ty <= Math.floor(y) + 1; ty++) for (let tx = Math.floor(x) - 1; tx <= Math.floor(x) + 1; tx++) {
    const dir = stairAt(map, tx + 0.5, ty + 0.5, z), dx = tx + 0.5 - x, dy = ty + 0.5 - y, d = Math.hypot(dx, dy);
    if (!dir || d >= near || d > 0.01 && castRay(floor.walls, x, y, dx / d, dy / d, d).hit) continue;
    near = d; best = { x: tx + 0.5, y: ty + 0.5, dir };
  }
  return best;
}

// Floor IDs stay non-negative on the wire. Ground remains 0 and the original upper
// floor stays 1. The basement occupies the last slot but connects only to ground.
export function stairTarget(map,z,dir) {
  if (dir && z===map.basement) return 0;
  if (dir<0 && z===0 && map.basement!=null) return map.basement;
  return z+dir;
}

/** How many floors there are between two of them, a basement being the one under the ground. */
export function floorsApart(map, a, b) {
  const height = (z) => (z === map.basement ? -1 : z);
  return Math.abs(height(a) - height(b));
}

/** The stair at this position, or 0 if there is none. +1 goes up, -1 goes down. */
export function stairAt(map, x, y, z) {
  const floor = map.floors[z];
  if (!floor) return 0;
  const d = deckAt(floor, Math.floor(x), Math.floor(y));
  if (d === DECK.STAIR_UP) return 1;
  if (d === DECK.STAIR_DOWN) return -1;
  return 0;
}
