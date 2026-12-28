export {stairTarget} from './index.js';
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
import {longRaids,regions} from './historicSizes.js';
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

