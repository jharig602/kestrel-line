// Resolve on the immutable survey. Anyone opening the same raid must see the
// same hiding place, even when the squad has opened a door or cut the power.
import { EVIDENCE } from '../data/evidence.js';
import { KEYS, DROPS } from '../data/fieldwork.js';
import { ACTION } from '../tuning.js';
import { canTouch } from '../sim/vision.js';
import { inZone } from './floors.js';
import { handleOf } from './furniture.js';
import { sectorFor, inSector } from './sector.js';
import { sectorNav, indexOf, pointOf } from './nav.js';

export function approach(map, nav, site, zone) {
  const z=site.z||0, reach=Math.ceil(ACTION.REACH)+(site.host?Math.ceil(Math.max(site.x1-site.x0,site.y1-site.y0)/2):0);
  let best, distance=Infinity;
  for(let dy=-reach;dy<=reach;dy++) for(let dx=-reach;dx<=reach;dx++) {
    const x=Math.floor(site.x)+dx, y=Math.floor(site.y)+dy;
    if(x<0||x>=nav.w||y<0||y>=nav.h) continue;
    const i=indexOf(nav,x,y,z);
    if(!nav.main[i]) continue;
    const p=pointOf(nav,i);
    if(zone && !inZone(zone,p)) continue;
    const hand=handleOf(site,p), d=Math.hypot(p.x-hand.x,p.y-hand.y);
    if(d<distance && canTouch(map,p,hand,ACTION.REACH)) { best=p; distance=d; }
  }
  return best;
}

// A moved or re-skinned room can still host its evidence. Prefer its original
// kind and corner. Never move evidence outside the objective or into a safe.
// Only the evidence and keys receive a removable object. Delivery and
// planting stops still use their original container and interaction.
export const PERSONAL_REQUESTS=[...EVIDENCE,...KEYS];
export const CLUES=[...PERSONAL_REQUESTS,...DROPS];
export function resolveEvidence(map, clues=CLUES) {
  const used=new Set(), sites=new Map(), issues=[];
  for(const clue of clues) {
    if(clue.map!==map.id) continue;
    const zone=map.zones.find(z=>z.id===clue.zone);
    const fail=reason=>issues.push(map.id+' / '+clue.zone+' / '+clue.id+' · '+reason);
    if(!zone) { fail('missing room'); continue; }
    const sector=sectorFor(map,clue.side), nav=sectorNav(map,sector);
    const x=clue.east?zone.x1+1:zone.x0, y=zone.y0;
    const rank=c=>Math.hypot(c.x-x,c.y-y);
    const boxes=map.containers.filter(c=>!c.host && !used.has(c.id) && !c.locked && c.kind!=='safe' &&
      inSector(sector,c) && inZone(zone,c)).sort((a,b)=>
        Number(b.kind===clue.kind)-Number(a.kind===clue.kind) || rank(a)-rank(b) ||
        (a.id<b.id?-1:a.id>b.id?1:0));
    for(const box of boxes) {
      const at=approach(map,nav,box,zone);
      if(!at) continue;
      sites.set(clue.id,{box,at,zone});
      used.add(box.id);
      // Anything with a lid will do to leave something in, or to hang a key in.
      if(box.kind!==clue.kind && clue.serial) fail('using '+box.kind+' in place of '+clue.kind);
      break;
    }
    if(!sites.has(clue.id)) fail('no reachable unlocked container');
  }
  return {sites,issues};
}
const surveys=new WeakMap();
export function evidenceSites(map) {
  const base=map.baseMap||map;
  if(!surveys.has(base)) surveys.set(base,resolveEvidence(base));
  return surveys.get(base);
}
