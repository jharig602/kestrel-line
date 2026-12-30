// Keep new quest props independent of the frozen sequence in artPasses.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ITEMS} from '../shared/items/registry.js';
import {jobModel,jobArt} from '../client/render/jobArt.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
const expected=[
  "key-job-bank",
  "key-job-cellar",
  "key-job-chalet",
  "key-job-darkroom",
  "key-job-filter",
  "key-job-paymaster",
  "key-job-plates",
  "key-job-porter",
  "key-job-records",
  "key-job-survey",
  "proof-masterkey",
  "proof-ash",
  "proof-bench",
  "proof-bookings",
  "proof-carbon",
  "proof-claim",
  "proof-dental",
  "proof-docket",
  "proof-enginebook",
  "proof-fifth",
  "proof-guestlist",
  "proof-letter",
  "proof-pumplog",
  "proof-airtag",
  "proof-bellwire",
  "proof-cartridge",
  "proof-clapper",
  "proof-clockhand",
  "proof-echo",
  "proof-flask",
  "proof-mic",
  "proof-negative",
  "proof-ribbon",
  "proof-rollcall",
  "proof-runoff",
  "proof-punchcard",
  "proof-replacement",
  "proof-requests",
  "proof-reservation",
  "proof-salt",
  "proof-seatcard",
  "proof-slip",
  "proof-sublet",
  "proof-third",
  "proof-strap",
  "proof-tallies",
  "proof-tap",
  "proof-token",
  "proof-twins",
  "proof-wages",
  "proof-waxseal",
  "proof-wedge"
];
const ids=Object.keys(ITEMS).filter(k=>jobModel(k));
assert.deepEqual(ids.sort(),expected.slice().sort());
const shapes=new Set();
let triangles=0;
const sizes=[];
for(const id of expected){
 const d=ITEMS[id];
 assert(d.evidence&&d.w===1&&d.h===1,id);
 const model=jobModel(id);
 assert.equal(jobModel(id),model,id);
 const g=hardware(d),mesh=droppedItem(d,null,.171);
 try{
  assert(mesh.castShadow&&mesh.receiveShadow&&mesh.material.depthTest,id);
  for(const [k,a] of Object.entries(g.attributes)){
   assert(a.array.every(Number.isFinite),id+' '+k);
   assert.deepEqual(mesh.geometry.attributes[k].array,a.array,id+' '+k);
  }
  assert.deepEqual(mesh.geometry.index.array,g.index.array);
  const a=g.attributes.position.array;
  assert(a.length>18&&g.index.count%3===0&&g.index.count<=15000,id);
  for(let j=0;j<g.index.count;j+=3){
   const i=g.index.getX(j)*3,b=g.index.getX(j+1)*3,c=g.index.getX(j+2)*3;
   assert(Math.max(i,b,c)+2<a.length,id);
   const x=a[b]-a[i],y=a[b+1]-a[i+1],z=a[b+2]-a[i+2];
   const u=a[c]-a[i],v=a[c+1]-a[i+1],w=a[c+2]-a[i+2];
   assert(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-13,id+' collapsed triangle');
  }
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  const key=d.type==='key'||id==='proof-masterkey';
  const span=Math.max(max.x-min.x,max.z-min.z);
  assert(Math.abs(min.y-.015)<1e-5&&max.y>min.y,id+' floor');
  assert(span>=(key ? .28999 : .26999)&&span<=(key ? .33001 : .37001),id+' scale');
  sizes.push(span);triangles+=g.index.count/3;
  shapes.add(createHash('sha256').update(a).digest('hex'));
 }finally{mesh.material.dispose();g.dispose()}
}
assert.equal(shapes.size,expected.length);
for(const d of Object.values(ITEMS))if(!expected.includes(d.id))assert.equal(jobArt(null,d,40,40),false,d.id);
releaseDrops();
console.log(expected.length,'individual quest objects,',triangles,'triangles. Stable IDs, distinct shape, ground clearance, light shadows and cache paths passed.');
