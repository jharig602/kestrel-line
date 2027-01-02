// Fixed two-way sets live on the far wall so their controls face the camera.
// The walking destination is always a clear floor cell in front of the set.
import { fixtures, handleAt } from './controls.js';
import { handleOf } from './furniture.js';
import { navFor, indexOf } from './nav.js';
import { inZone } from './floors.js';
import { MAT } from '../sim/materials.js';
import { DECK } from '../sim/deck.js';
import { ACTION } from '../tuning.js';
import { canTouch } from '../sim/vision.js';
import { isCold } from './draws.js';

const cache=new WeakMap();
// Timber as well: without it Blackpine and the Hotel had hardly anywhere to hang one.
const hard=[MAT.BRICK,MAT.CONCRETE,MAT.SHEET,MAT.ROCK,MAT.PLYWOOD];
// How many a map has, and how many of those hang where hardly anybody goes.
export const RADIOS={MOST:12,COLD:8};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const close=(a,b,r)=>a.z===(b.z||0)&&distance(a,b)<r;
export function relayStations(world){
  const map=world.baseMap||world;
  if(cache.has(map))return cache.get(map);
  const nav=navFor(map),sites=[],out=new Map();
  // The base survey has no live controls or 'changed' state. Its cached
  // fixture layout still describes the faces an operator could interact with.
  const controls=[...fixtures(map).byId.values()];
  const searches=[...map.containers,...(map.furniture||[])];
  function occupied(at){
    const prompt=hand=>hand&&canTouch(map,at,hand,ACTION.REACH);
    // A hosted box can sit at the midpoint of a long searchable rack.
    // The reachable point is its near edge, exactly as in findNearest.
    if(searches.some(c=>c.z===at.z&&prompt(handleOf(c,at))))return true;
    if(controls.some(c=>prompt(handleAt(c,at))))return true;
    // Include unsearchable fittings. Test the whole operating cell and
    // the backing strip used by the wall-mounted set, not just one corner.
    return map.fittings?.some(c=>(c.z||0)===at.z&&c.x<at.x+.5&&c.x+c.w>at.x-.5&&
      c.y<at.y+.5&&c.y+c.h>at.y-.53);
  }
  const guarded=q=>map.haunts?.some(h=>h.x0<=q.x0&&h.y0<=q.y0&&h.x1>=q.x1&&h.y1>=q.y1&&h.floors.includes(q.z||0))||map.posts.some(p=>inZone(q,p)&&!q.openAir);
  for(const room of map.zones){
    // A mission's own name for a building is the same rooms again. Nor in a building a boss may be in.
    // And on a wall, not on a boulder or a parked digger, which are as solid as brick to the grid.
    if((map.id==='mall'&&room.id==='gallery')||room.id.startsWith('outer-')||room.openAir||guarded(room))continue;
    if(!map.floors[room.z||0])continue;
    const z=room.z||0,f=map.floors[z],w=f.w,g=f.walls.cells;
    const free=(x,y)=>g[y*w+x]===MAT.OPEN&&f.deck[y*w+x]===DECK.SOLID&&nav.main[indexOf(nav,x,y,z)];
    const middle=(room.x0+room.x1+1)/2;
    let best;
    for(let y=Math.max(1,room.y0);y<=Math.min(f.h-2,room.y1);y++)
    for(let x=Math.max(1,room.x0);x<=Math.min(w-2,room.x1);x++){
      const i=(y-1)*w+x;
      if(!hard.includes(g[i])||!hard.includes(g[i+1])||!hard.includes(g[i-1]))continue;
      if(!free(x,y)||!free(x,y+1))continue;
      const at={x:x+.5,y:y+.5,z};
      const q={id:'radio-'+z+'-'+x+'-'+y,at,x:at.x,y:at.y-.42,z,box:'Dispatch radio',room:room.name,cold:isCold(map,room.id)};
      if(best&&Math.abs(q.x-middle)>=Math.abs(best.x-middle))continue;
      if(sites.some(r=>close(q,r,13))||map.containers.some(c=>close(q,c,2.5)))continue;
      if(map.fittings?.some(c=>close(q,c,1.2))||controls.some(c=>close(q,c,1.6)))continue;
      if(!occupied(at)&&canTouch(map,at,q,ACTION.REACH))best=q;
    }
    if(best)sites.push(best);
  }
  // A small, spread-out network. Players may have different assignments.
  const some=[...sites.filter(q=>q.cold)],rest=sites.filter(q=>!q.cold);
  while(out.size<RADIOS.MOST){
    // The cold rooms first. The busier ones fill up what is left.
    const sites=out.size<RADIOS.COLD&&some.length||!rest.length?some:rest;
    if(!sites.length)break;
    const score=q=>(/signal|dispatch|radio|communications|command/i.test(q.room)?18:0)
      +Math.min(map.w,...[...out.values()].map(p=>distance(p,q)));
    sites.sort((a,b)=>score(b)-score(a));
    const pick=sites.shift();
    out.set(pick.id,pick);
  }
  cache.set(map,out);
  return out;
}
