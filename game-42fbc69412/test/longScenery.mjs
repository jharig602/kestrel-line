// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import {MAT} from '../shared/sim/materials.js';

globalThis.location={search:'?scale=long'};
const {mapDef,mapIds,loadMap}=await import('../shared/world/maps/classic.js');
const {entries}=await import('../client/render/approaches.js');
const {design}=await import('../client/render/prior-districts.js');
const {Builder}=await import('../client/render/surface.js');
const {crossings,galleryPipes}=await import('../client/render/prior-crossings.js');

// Inspect the authored grid before the simulation installs its hazard rim.
function groups(rows,char){
 const w=rows[0].length,h=rows.length,seen=new Uint8Array(w*h),sizes=[];
 const match=i=>!seen[i]&&i%w>0&&i%w<w-1&&i>=w&&i<(h-1)*w&&rows[Math.floor(i/w)][i%w]===char;
 for(let i=0;i<w*h;i++)if(match(i)){
   const group=[i];seen[i]=1;
   for(const j of group)for(const k of [j-w,j+w,j-1,j+1])if(match(k)){
     seen[k]=1;group.push(k);
   }
   sizes.push(group.length);
 }
 return sizes;
}

for(const id of mapIds().filter(id=>!['checkpoint','freight'].includes(id))){
 const m=loadMap(id),rows=mapDef(id).floors[0],links=entries(m);
 const pools=groups(rows,'!'),fences=groups(rows,'f');
 assert(pools.every(n=>n>=90),id+' isolated water '+pools);
 assert(fences.every(n=>n>=4),id+' isolated fence '+fences);
 if(['relay','tunnels','checkpoint'].includes(id))assert.equal(pools.length,0,id);
 else assert(pools.length>0,id);
 if(id==='quarry')assert.equal(pools.length,2);
 if(['resort','blackpine'].includes(id))
   assert(rows.slice(0,m.core.h).every(row=>!row.slice(0,m.core.w).includes('!')),id+' old boundary');
 assert.equal(links.length,m.land.blocks.length,id+' missing approach');
 for(const {points} of links)for(const [x,y] of points)
   assert.equal(m.grid.cells[y*m.w+x],MAT.OPEN,id+' blocked approach '+[x,y]);
 const rooms=m.zones.filter(q=>q.trade);
 assert.equal(rooms.length,id==='tunnels'?m.land.sites.length:m.land.blocks.length,id);
 for(const q of rooms)assert(design(id,q.trade),id+' missing room finish '+q.trade);
 const fittings=m.fittings.filter(f=>f.building);
 for(const q of fittings){
   assert(rooms.some(r=>r.id===q.building&&r.trade===q.venue));
   for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)
     assert.equal(m.grid.cells[y*m.w+x],MAT.LOW,id+' furnishing '+[x,y]);
 }
 const b=new Builder();
 if(id==='tunnels')galleryPipes(m,b);
 else crossings(m,b);
 if(id==='tunnels'||['mill','blackpine','freight'].includes(id))assert(!b.empty,id+' missing scenery');
 assert(b.p.every(Number.isFinite),id+' scenery coordinates');
 console.log(id,rooms.length,'rooms',fittings.length,'fittings',pools.length,'water sections',fences.length,'fence runs');
}
