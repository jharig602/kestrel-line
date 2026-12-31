import {hasRoomDetails} from '../shared/world/maps/roomPlans.js';
// A fitted search must be on a walkable route, not just adjacent to an
// empty square. Verify the usable side, the material and the actual mesh.
import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {navFor,indexOf} from '../shared/world/nav.js';
import {canTouch} from '../shared/sim/vision.js';
import {handleOf} from '../shared/world/furniture.js';
import {ACTION} from '../shared/tuning.js';
import {Builder} from '../client/render/surface.js';
import {fitting} from '../client/render/fittings.js';
import {furniture,refit} from '../client/render/specimen.js';

const machinery=new Set('mould wheel scale levers engine roller sieve drum kiln line helm canoe sled'.split(' '));
const decorative=new Set(['curtain','waiting','timetable','chair','valves','diagram','bales']);
const counts={};
for(const id of mapIds()){
 if(!hasRoomDetails(id))continue;
 const m=loadMap(id),nav=navFor(m),entries=new Map([...m.containers,...m.furniture].map(c=>[c.host||c.id,c]));
 let additions=0,refits=0,searches=0,triangles=0;
 for(const f of m.fittings){
  if(f.standalone===undefined)continue;
  const {x,y,z,w,h}=f,key='f'+z+'.'+x+'.'+y,c=entries.get(key);
  const label=[id,f.venue,key,f.model].join(' ');
  if(f.standalone)additions++;else refits++;
  const walls=m.floors[z].walls.cells;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   assert([MAT.LOW,MAT.TALL].includes(walls[j*m.w+i]),label+' lost solidity');
  }
  if(machinery.has(f.model))assert(!c,label+' machinery should not hold loot');
  else if(!decorative.has(f.model))assert(c,label+' missing search');
  if(c){
   if(f.standalone)assert.equal(c.id,key,label+' displaced an original box');
   let access=false;
   for(let j=y-1;j<=y+h;j++)for(let i=x-1;i<=x+w;i++){
    const at={x:i+.5,y:j+.5,z};
    if(nav.main[indexOf(nav,i,j,z)]&&canTouch(m,at,handleOf(c,at),ACTION.REACH))access=true;
   }
   assert(access,label+' inaccessible');
   searches++;
  }
  const b=new Builder();b.profile=furniture[f.kind];fitting(b,f,id);refit(b,0,b.profile);
  assert(b.i.length&&b.i.length%3===0&&b.i.every(i=>i>=0&&3*i<b.p.length),label);
  assert(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite)&&b.uv.every(Number.isFinite),label);
  let foot=Infinity;
  for(let i=0;i<b.p.length;i+=3)foot=Math.min(foot,b.p[i+1]);
  assert(foot>=-.002&&foot<.021,label+' suspended at '+foot);
  triangles+=b.i.length/3;
 }
 assert(additions>0&&searches>0,id);
 counts[id]={additions,refits,searches,triangles};
}
console.table(counts);
