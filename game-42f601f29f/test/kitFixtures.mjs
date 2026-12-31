import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {fitting} from '../client/render/fittings.js';
import {cargo} from '../client/render/railPort.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {kitFixtures} from '../client/render/kitFixtures.js';
import {furniture,refit} from '../client/render/specimen.js';
const seen=new Set();
for(const id of mapIds()){
 for(const [i,f] of loadMap(id).fittings.entries()){
  const hull=f.kind==='bones',name=hull?'bones':roleDesign(id,f)?.name;
  if(!hull&&!Object.hasOwn(kitFixtures,name))continue;
  const b=new Builder();
  b.profile=furniture[f.kind];
  const slot=Object.freeze({...f});
  if(hull)cargo(b,slot);
  else{
   const preview=new Builder();
   preview.profile=b.profile;
   assert(tradeStation(preview,slot,id,i),name);
   fitting(b,slot,id,i);
   assert.deepEqual(preview.p,b.p);
  }
  refit(b,0,b.profile);
  const geo=b.build();geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  const count=b.i.length/3;
  console.log(name,count,max.y.toFixed(2));
  assert(min.y>=-1e-6&&min.y<.01&&max.y>=.9&&max.y<=(hull?7:2.15),name);
  assert(min.x>=f.x&&min.z>=f.y&&max.x<=f.x+f.w&&max.z<=f.y+f.h,name);
  for(const a of [b.n,b.p,b.c,b.uv])assert(a.every(Number.isFinite),name);
  assert(b.i.every(q=>q>=0&&q<b.p.length/3),name);
  assert(count>500&&count<(hull?12000:5100),name);
  seen.add(name);
  geo.dispose();
 }
}
assert.equal(Object.keys(kitFixtures).length,20);
assert.equal(seen.size,21);
