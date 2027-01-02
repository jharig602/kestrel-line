import { railway } from "../rail.js";
import { giveShapes } from '../solids.js';
import {arrangeRoomLoot} from '../roomLoot.js';
import {furnish,unbox,openPockets} from '../furniture.js';
import {armsBoxes} from '../armsBoxes.js';
import {plantBrush,screenedPost} from './brush.js';
import {installWalls} from '../wallProfiles.js';
import {MAT} from '../../sim/materials.js';
import { installBorder } from '../border.js';
import { clearDoors } from '../doorways.js';
import { circleFits, castRay } from '../../sim/grid.js';
import { DECK, deckAt } from '../../sim/deck.js';
import { compileMap } from '../floors.js';
import { BODY, MOVE, SIM, RAID } from '../../tuning.js';
import {places} from './places.js';
import {buildDistrictGrid} from './district.js';
import {lantern} from './lantern.js';
import {tramDepot} from './tramDepot.js';
import {regions} from './longRaids.js';

const cache=new Map(), definitions=new Map();
export function mapIds(){return Object.keys(places)}
export function mapDef(id){
  if(!Object.hasOwn(places,id))return null;
  if(!definitions.has(id))definitions.set(id,id==='mall'?lantern(places[id]):id==='tram'?tramDepot(places[id]):buildDistrictGrid(places[id]));
  return definitions.get(id);
}

export function loadMap(id){
  if(cache.has(id))return cache.get(id);
  const def=mapDef(id);
  if(!def)throw Error('Unknown map '+id);
  const map=compileMap(def);
  map.active=regions[id][3];
  map.land=def.land;
  map.land.railway=railway(id); map.land.tramway=railway(id,"tram");
  map.land.towns=map.land.sites;
  map.land.roads=map.land.lines.filter(l=>l.kind==='road'||l.kind==='gallery').map(l=>l.points);
  map.land.rail=map.land.lines.find(l=>l.kind==='rail')?.points;
  if(def.land.heights) map.grid.relief=def.land.relief;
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
  // Clear two trunks at the end of the northern siding after scattering so
  // no existing spawn, loot, terrain or tree sequence moves elsewhere.
  if(id==='checkpoint')for(const [x,y] of [[229,7],[235,9]]){
    const i=y*map.w+x;
    if(f.walls.cells[i]===MAT.TREE)f.walls.cells[i]=MAT.OPEN;
  }
  installBorder(map);
  plantBrush(map);
  installWalls(map);
  arrangeRoomLoot(map);
  map.furniture = furnish(map);
  unbox(map);
  openPockets(map);
  armsBoxes(map);
  if(id==='blackpine'){
    // Place the rotating patrol on connected ground behind cover, away from insertions.
    const homes=[[30,67],[84,26],[154,40],[51,95],[185,67],[107,91],[42,121],[178,121],[71,54]];
    map.land.hides=homes.map(([tx,ty])=>{
      let best=Infinity,point;
      for(let j=0;j<seen.length;j++){
        if(!seen[j])continue;
        const x=j%map.w+.5,y=Math.floor(j/map.w)+.5,d=(x-tx)**2+(y-ty)**2;
        if(d>=best||!screenedPost(map,x,y))continue;
        best=d;point={x,y,z:0};
      }
      if(!point)throw Error('Blackpine patrol has no safe ground');
      return point;
    });
  }
  map.durationTicks = Math.round((def.minutes ? def.minutes * 60 : RAID.DURATION) * SIM.HZ);
  giveShapes(map);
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
