import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {fitting} from '../client/render/fittings.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {venueBenches} from '../client/render/venueBenches.js';
import {furniture,refit} from '../client/render/specimen.js';
const counts={},peak={};
for(const id of mapIds()){
 const m=loadMap(id);
 for(const [i,f] of m.fittings.entries()){
  const name=roleDesign(id,f)?.name;
  if(!Object.hasOwn(venueBenches,name))continue;
  const b=new Builder(),preview=new Builder();
  b.profile=preview.profile=furniture[f.kind];
  assert(tradeStation(preview,f,id,i),name);
  fitting(b,Object.freeze({...f}),id,i);
  assert.deepEqual(preview.p,b.p);
  refit(b,0,b.profile);
  const geo=b.build();geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  assert(min.y===0&&max.y>=.85&&max.y<=2.1,[name,min.y,max.y]);
  assert(min.x>=f.x&&min.z>=f.y&&max.x<=f.x+f.w&&max.z<=f.y+f.h,name);
  for(const a of [b.n,b.p,b.c,b.uv])assert(a.every(Number.isFinite));
  assert(b.i.every(q=>q>=0&&q<b.p.length/3));
  assert(b.i.length/3<5500,[name,b.i.length/3]);
  peak[name]=Math.max(peak[name]||0,b.i.length/3);
  counts[name]=(counts[name]||0)+1;
 }
}
// How many there are changes with the rooms. None of the designs may be gone from every map.
for(const k of Object.keys(venueBenches))assert(counts[k]>0,k);
console.log(counts,peak);
