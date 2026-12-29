// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import { loadMap,mapIds } from '../shared/world/maps/classic.js';
import { zoneAt } from '../shared/world/floors.js';
import { MAT } from '../shared/sim/materials.js';
import { DECK } from '../shared/sim/deck.js';
import { Builder } from '../client/render/surface.js';
import { boundarySites,dangerRim } from '../client/render/prior-horizon.js';
import { design } from '../client/render/prior-districts.js';
import { venue } from '../client/render/prior-venues.js';
import { finishCode } from '../client/render/prior-interiors.js';
import { fitting } from '../client/render/fittings.js';
import { stairFlight } from '../client/render/prior-steps.js';

let rooms=0,steps=0,kit=0,retained=0,removed=0;
const styles=new Set(), places=new Set();
for(const id of mapIds()){
  const map=loadMap(id),{w,h,grid:{cells}}=map,prior=cells.slice(),gaps=dangerRim(map);
  const at=(x,y)=>x<0||x>=w||y<0||y>=h?MAT.VOID:cells[y*w+x];
  for(const q of map.zones){
    const profile=design(id,q.id);
    if(q.name&&!q.openAir&&['wood','tile','metal'].includes(q.surface))assert(profile,id+' '+q.id);
    if(!profile)continue;
    const v=venue(map,q);
    assert(v.lamp.every(n=>n>0&&n<=1));
    assert.match(profile.tone,/^#[0-9a-f]{6}$/);
    styles.add(profile.style);places.add(id);rooms++;
  }
  for(const [i,m] of cells.entries()){
    if(!gaps[i]){if(m===MAT.FENCE)retained++;continue}
    const x=i%w,y=Math.floor(i/w);
    assert.equal(m,MAT.FENCE);
    assert([-1,0,1].some(a=>[-1,0,1].some(b=>at(x+a,y+b)===MAT.VOID)));
    removed++;
  }
  for(const q of boundarySites(map)){
    if(q.rock)continue;
    const i=q.x+q.y*w;
    if(q.kind<2)assert.equal(gaps[i],q.kind+1,JSON.stringify([id,q]));
    else assert(!gaps[i],JSON.stringify([id,q]));
  }
  for(const [z,f] of map.floors.entries())for(const [i,d] of f.deck.entries()){
    if(d!==DECK.STAIR_DOWN&&d!==DECK.STAIR_UP)continue;
    const b=new Builder(),x=i%w,y=Math.floor(i/w);
    stairFlight(b,map,z,x,y,d===DECK.STAIR_UP);
    assert(b.p.length>60&&b.p.every(Number.isFinite));steps++;
    for(let j=0;j<b.p.length;j+=3){
      const tx=Math.floor(b.p[j]),ty=Math.floor(b.p[j+2]);
      const n=tx+ty*w;
      if(n!==i)assert(f.deck[n]===DECK.SOLID&&f.walls.cells[n]===MAT.OPEN,JSON.stringify({id,z,x,y,tx,ty,point:b.p.slice(j,j+3)}));
    }
  }
  const order=new Map();
  for(const f of map.fittings){
    if(!f.venue||f.venue==='cinema')continue;
    const key=f.venue+f.z, index=order.get(key)||0;order.set(key,index+1);
    const b=new Builder();fitting(b,f,id,index);kit++;
    assert(b.p.every(Number.isFinite));
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i]-f.x,y=b.p[i+2]-f.y;
      assert(x>=-.001&&x<=f.w+.001&&y>=-.001&&y<=f.h+.001,f.venue);
    }
  }
  if(id==='resort'){
    for(const z of [0,1])for(let y=15;y<34;y++)for(let x=21;x<58;x++){
      const name=zoneAt(map,x+.5,y+.5,z)?.id;
      if(name==='kitchen')continue;
      for(const code of [2,3])assert([12,13].includes(finishCode(map,z,x,y,code)));
    }
    assert.equal(finishCode(map,0,49,28,3),15);
  }
  assert.deepEqual(cells,prior);
}
assert.equal(places.size,8);
assert(rooms>=190&&styles.size>=60&&removed>0&&retained>removed);
console.log({rooms,styles:styles.size,kit,steps,retained,removed});
