import {entriesFor} from '../shared/world/sector.js';
import assert from 'node:assert/strict';
globalThis.location={search:'?scale=long'};
const {loadMap,mapIds}=await import('../shared/world/maps/index.js');
const {indexOf,navFor}=await import('../shared/world/nav.js');
const {rotatingExits}=await import('../server/exitRotation.js');
const {roadMask}=await import('../shared/world/maps/corridors.js');
const {regions}=await import('../shared/world/maps/longRaids.js');
for(const id of mapIds()){
  const m=loadMap(id),nav=navFor(m),sets=new Set();
  if(!m.land.entries)assert(m.w*m.h<=10*m.core.w*m.core.h,id+' exceeds ten times the standard area');
  assert.deepEqual([m.w,m.h],regions[id].slice(0,2),id+' briefing dimensions');
  assert.equal(nav.open.length,nav.walk.reduce((n,i)=>n+i,0),id+' stranded cells');
  for(const p of [...m.spawns,...m.extracts])assert(nav.main[indexOf(nav,p.x,p.y,p.z||0)],id+' '+p.id);
  assert(m.land.sites.length>=(['garrison','tram','mall'].includes(id)?4:7) && /* a small town behind a wall */ m.land.sites.length<=20);
  // Include the links inside the legacy districts and their service roads.
  if(!m.land.entries)for(const {kind,points} of m.land.lines){
    if(kind==="water"||kind==="alcove")continue;
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[u,v]=points[j],n=Math.ceil(Math.hypot(u-a,v-b));
      for(let k=0;k<=n;k++){
        const x=Math.round(a+(u-a)*k/n),y=Math.round(b+(v-b)*k/n);
        if(x>1&&y>1&&x<m.w-2&&y<m.h-2)assert(!m.grid.cells[y*m.w+x],id+" "+kind+" obstructed at "+[x,y]);
      }
    }
  }
  // Hawksgate's streets are laid out by the town itself.
  const turn=id==='mill',mask=['garrison','tram','mall'].includes(id)?[]:turn?roadMask(id,m.h,m.w):roadMask(id,m.w,m.h);
  for(let i=0;i<mask.length;i++){
    const x=i%m.w,y=Math.floor(i/m.w);
    if(x<m.land.W&&(turn?y>=m.h-m.land.H:y<m.land.H))continue;
    if(mask[turn?m.h-1-y+x*m.h:i]===2)assert(!m.grid.cells[i],id+' road blocked '+[x,y]);
  }
  for(const [a,b,u,v] of m.land.fields)
    for(let y=b-v;y<=b+v;y++)for(let x=a-u;x<=a+u;x++)
      if(((x-a)/u)**2+((y-b)/v)**2<1)assert(!m.grid.cells[y*m.w+x],id+' field blocked '+[x,y]);
  for(const p of m.spawns)for(const role of ['pmc','scav']){
    if(!entriesFor(m,role).includes(p))continue;
    for(const seed of [113,8926]){
      const r=rotatingExits(m,p.x,p.y,seed,role);
      assert.equal(new Set(r).size,role==='pmc'?m.active:Math.max(3,m.active-1),id+' '+p.id);
      assert(r.filter(e=>!e.require).length>=2);
      if(p===m.spawns[0]&&role==='pmc')sets.add(r.map(e=>e.id).sort().join());
    }
  }
  for(let seed=8;seed<26&&sets.size<2;seed++)sets.add(rotatingExits(m,m.spawns[0].x,m.spawns[0].y,seed).map(e=>e.id).sort().join());
  assert(sets.size>1,id+' rotation');
  console.log(id,m.w,m.h,nav.open.length,m.spawns.length,m.land.sites.length,m.land.blocks.length);
}
