// Independent of loot and bot RNG. Pick two reliable ways out on different
// bearings first. Shorter timed/paid routes are opportunities, never mandatory.
import { assignments } from './longRoutes.js';
import { makeRng } from '../shared/core/rng.js';
import { findPath, navFor } from '../shared/world/nav.js';

export function rotatingExits(map,x,y,seed,role='pmc') {
  if(map.land)return assignments(map,x,y,seed,role);
  const rng=makeRng(seed ^ 0x3194d1);
  const nav=navFor(map), from={x,y,z:0};
  const slots=map.active || 4, count=role==='scav'?Math.max(3,slots-1):slots;
  const distance=e=>Math.hypot(e.x-x,e.y-y);
  const longest=Math.max(...map.extracts.map(distance));
  const choices=map.extracts.map(e=>({e,d:distance(e),j:rng.range(.75,1.28)}))
    .filter(q=>q.d>=Math.min(38,longest*.3) && (!map.active || q.d>=longest*.29));
  const selected=[];
  function pick(test,preferred){
    const ranked=choices.filter(({e})=>!selected.includes(e)&&test(e));
    for(const q of ranked){
      const gap=Math.min(longest,...selected.map(e=>Math.hypot(q.e.x-e.x,q.e.y-e.y)));
      q.score=q.j*(.57*longest+.38*gap-Math.abs(preferred*longest-q.d));
    }
    ranked.sort((a,b)=>b.score-a.score);
    for (const q of ranked){
      const path=findPath(nav,from,q.e);
      if(!path)continue;
      let walk=0;
      for(let i=1;i<path.length;i++)walk+=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y,(path[i].z-path[i-1].z)*3);
      if(map.active && walk<Math.min(.31,preferred*.76)*longest)continue;
      selected.push(q.e);return true;
    }
    return false;
  }
  pick(e=>!e.require,.86);
  pick(e=>!e.require,.66);
  if(count>3 || rng.chance(.5))pick(e=>e.require?.fee,.44);
  if(selected.length<count)pick(e=>e.require?.after,.55);
  while(selected.length<count&&pick(()=>true,.72)){}
  return selected;
}
