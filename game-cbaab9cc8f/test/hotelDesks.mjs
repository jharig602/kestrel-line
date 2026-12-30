import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {fitting} from '../client/render/fittings.js';
import {furniture,refit} from '../client/render/specimen.js';

const hotel=loadMap('resort'),counts={guestDesk:0,reception:0};
for(const f of hotel.fittings){
  if(!Object.hasOwn(counts,f.model))continue;
  counts[f.model]++;
  const guest=f.model==='guestDesk';
  const b=new Builder();
  b.profile=furniture.desk;
  fitting(b,Object.freeze({...f}),hotel.id);
  refit(b,0,b.profile);
  const {index,attributes}=b.build();
  for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite));
  assert.ok(index.count/3 <= (guest?940:1600));
  const {position:p,uv}=attributes;
  const finish=i=>Math.floor((uv.getX(i)+.25)/4);
  const points=Array.from({length:p.count},(_,i)=>i);
  for(const i of points){
    assert.ok(p.getX(i)>f.x&&p.getX(i)<f.x+f.w);
    assert.ok(p.getZ(i)>f.y&&p.getZ(i)<f.y+f.h);
    assert.ok(p.getY(i)>=0&&p.getY(i)<1.55);
  }
  assert.ok(points.some(i=>p.getY(i)===0));
  for(const tag of [4,5,13,37])assert.ok(points.some(i=>finish(i)===tag));
  if(guest){
    const shade=points.filter(i=>finish(i)===4&&p.getY(i)>1.25);
    for(const [values,axis] of [[shade.map(i=>p.getX(i)),f.x+f.w-.32],[shade.map(i=>p.getZ(i)),f.y+.32]]){
      assert.ok(Math.abs((Math.min(...values)+Math.max(...values))/2-axis)<.001,'baked lamp axis');
    }
  }else{
    const screens=new Set(points.filter(i=>finish(i)===1).map(i=>Math.floor((p.getX(i)-f.x)/3)));
    assert.equal(screens.size,3);
  }
}
assert.deepEqual(counts,{guestDesk:10,reception:1});
console.log('Resort desks, lamps, terminals and reserved footprints passed');
