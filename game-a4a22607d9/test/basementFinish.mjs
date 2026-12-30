import {hasRoomDetails} from '../shared/world/maps/roomPlans.js';
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {DECK} from '../shared/sim/deck.js';
import {MAT} from '../shared/sim/materials.js';
import {Builder} from '../client/render/surface.js';
import {basementFinish,finishBasement,floodLine} from '../client/render/basementFinish.js';
import {dress} from '../client/render/rooms.js';
let count=0,total=0;
for(const id of ['checkpoint','freight','mill','blackpine','resort','quarry','relay']){
 const map=loadMap(id),z=map.floors.findIndex(f=>f.basement),floor=map.floors[z],busy=new Set();
 for(const f of map.fittings)if(f.z===z)for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++)busy.add(y*map.w+x);
 for(const c of map.containers)if(c.z===z)busy.add(Math.floor(c.y)*map.w+Math.floor(c.x));
 const b=new Builder();
 finishBasement(b,map,0,busy);assert(b.empty);
 const walls=floor.walls.cells.slice(),deck=floor.deck.slice();
 finishBasement(b,map,z,busy);
 const full=new Builder();dress(map,z,full,{busy});
 if(hasRoomDetails(id))assert.deepEqual(full.p.slice(0,b.p.length),b.p);
 assert.deepEqual(floor.walls.cells,walls);assert.deepEqual(floor.deck,deck);
 assert(b.p.length&&b.p.every(Number.isFinite));
 const counts=new Map();
 for(let i=0;i<b.p.length;i+=12){
  const x=Math.floor(b.p[i]),y=Math.floor(b.p[i+2]),cell=y*map.w+x;
  assert(!busy.has(cell)&&deck[cell]===DECK.SOLID&&walls[cell]===MAT.OPEN);
  const q=map.zones.find(q=>q.z===z&&q.x0<=x&&x<=q.x1&&q.y0<=y&&y<=q.y1);
  assert(q&&basementFinish(q.id));
  for(let k=i;k<i+12;k+=3){
   assert.equal(Math.floor(b.p[k]),x);assert.equal(Math.floor(b.p[k+2]),y);
   assert(b.p[k+1]>0&&b.p[k+1]<.03);
  }
  counts.set(q.id,(counts.get(q.id)||0)+1);
 }
 for(const q of map.zones.filter(q=>q.z===z)){
  assert((counts.get(q.id)||0)>10,q.id);
  floodLine(q.id,(x,y,d,w,h,t)=>assert(d+t/2<.031&&w<=1&&y+h<1),.64,.66);
  count++;
 }
 total+=b.i.length/3;
 console.log(id,counts.size,'basement floors,',b.i.length/3,'triangles');
}
assert.equal(count,29);
assert(total<30000);
