import {MAT} from '../../sim/materials.js';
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

import {placeSites} from './sites.js';
import {longRaids,regions} from './longRaids.js';
for(const def of DEFS)placeSites(def);
import {longRaid,raidMinutes} from './longRaid.js';
const cache = new Map();
const expanded = new Map();

export function mapIds() { return DEFS.map((d) => d.id); }

export function mapDef(id) {
  const base=DEFS.find(d=>d.id===id);
  if(!base||!longRaids)return base||null;
  // Map names and timers appear together on the deployment screen. Reading
  // those must not construct eight million-tile districts at startup.
  if(!expanded.has(id)){
    const def={...base,minutes:raidMinutes[id]};
    let ready;
    for(const key of ['floors','zones','spawns','extracts','marks','fittings','posts','contour','land']){
      Object.defineProperty(def,key,{enumerable:true,get:()=> (ready ||= longRaid(base))[key]});
    }
    expanded.set(id,def);
  }
  return expanded.get(id);
}

/**
 * Compile a map definition into the object the sim uses: floors plus everything the raid
 * needs to place people and let them leave.
 */
export function loadMap(id) {
  if (cache.has(id)) return cache.get(id);

  const def = mapDef(id);
  if (!def) throw new Error(`unknown map: ${id}`);

  const map = compileMap(def);
  if(!longRaids){
    map.floors.forEach((f,z)=>clearDoors(def,f,z));
    installBorder(map);
    map.durationTicks=Math.round(def.minutes*60*SIM.HZ);
    cache.set(id,map);
    return map;
  }
  cache.clear();
  map.active=regions[id][3];
  map.land=def.land;
  // The original mill occupies the southwest after its quarter turn.
  const original=DEFS.find(m=>m.id===id);
  map.core={w:map.land.W,h:map.land.H,y0:id==='mill'?map.h-map.land.H:0,contour:original.contour};
  map.land.towns=map.land.sites;
  map.land.roads=map.land.lines.filter(l=>l.kind==='road'||l.kind==='gallery').map(l=>l.points);
  map.land.rail=map.land.lines.find(l=>l.kind==='rail')?.points;
  // Millrace was turned north. Keep each old search target's persistent ID.
  if(id==='mill')for(const c of map.containers){
    const u=map.h-1-Math.floor(c.y),v=Math.floor(c.x);
    c.id=c.z+'.'+u+'.'+v;
  }
  if(['relay','quarry','resort'].includes(id)) map.grid.relief=def.land.relief;
  const f=map.floors[0];
  for(let i=0;i<def.land.surface.length;i++)if(def.land.surface[i]){
    f.surface[i]=id==='tunnels'?4:def.land.surface[i];
    f.openAir[i]=id==='tunnels'?0:1;
  }
  map.floors.forEach((f,z)=>clearDoors(def,f,z));
  // Fill tiny pockets left inside scenery by the wider perimeter cuts.
  // This changes the physical floor, so every walkable square remains reachable.
  const queue=new Uint32Array(map.w*map.h),seen=new Uint8Array(queue.length);
  const start=map.spawns[0],i0=Math.floor(start.y)*map.w+Math.floor(start.x);
  queue[0]=i0;seen[i0]=1;
  const steps=[1,-1,map.w,-map.w];
  for(let k=0,tail=1;k<tail;k++)for(const d of steps){
    const j=queue[k]+d;
    if(!seen[j]&&f.walls.cells[j]===0){seen[j]=1;queue[tail++]=j}
  }
  for(let i=0;i<seen.length;i++)if(!seen[i]&&f.walls.cells[i]===0)f.walls.cells[i]=MAT.ROCK;
  for(const [x,y] of def.land.pantry){
    const locker=map.containers.find(c=>!c.z&&Math.floor(c.x)===x&&Math.floor(c.y)===y);
    if(locker){locker.rations=true;locker.name='Provisions Locker'}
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
