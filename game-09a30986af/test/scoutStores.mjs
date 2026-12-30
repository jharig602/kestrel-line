import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {furniture,refit} from '../client/render/specimen.js';
import {waterFixture} from '../client/render/utilityFixtures.js';
import {hardware} from '../client/render/drops.js';
import {partModel} from '../client/ui/fieldModels.js';
import {scoutPickup,scoutFloor} from '../client/render/scoutPickups.js';
import {ITEMS} from '../shared/items/registry.js';

const check=geo=>{
  const {position:p,normal:n}=geo.attributes;
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
  const index=geo.index.array;
  const at=(attribute,j)=>new THREE.Vector3().fromBufferAttribute(attribute,index[j]);
  for(let k=0;k<index.length;k+=3){
    const start=at(p,k),area=at(p,k+1).sub(start).cross(at(p,k+2).sub(start));
    assert(area.dot(at(n,k).add(at(n,k+1)).add(at(n,k+2)))>1e-10,'bad winding or area at '+k/3);
  }
  geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  return [min.x,max.x,min.y,max.y,min.z,max.z];
};
for(const x of [0,17]){
  const f=Object.freeze({x,y:13,z:0,w:2,h:2,venue:'laundry'});
  const b=new Builder();
  b.profile=furniture.pool;
  waterFixture(b,f);
  refit(b,0,b.profile);
  const geo=b.build(),bounds=check(geo);
  [x+.025,x+1.975,0,1.316,f.y+.5475,f.y+1.487].forEach((v,k)=>assert(Math.abs(bounds[k]-v)<2e-6));
  assert(b.uv.some((v,k)=>k%2===0&&Math.floor((v+.25)/4)===43));
  geo.dispose();
}
for(const id of ['d-moth','d-badger']){
  assert(scoutPickup(id)&&!scoutPickup(id+'-strike'));
  const faces=partModel(id,true),copy=structuredClone(faces);
  assert.equal(faces.filter(f=>f.lens).length,1);
  scoutFloor(faces);
  assert.deepEqual(copy,faces,'floor transform must preserve the inspection model');
  const geo=hardware(ITEMS[id]),bounds=check(geo);
  assert(Math.abs(bounds[2]-.015)<1e-6);
  assert(Math.abs(bounds[1]-bounds[0]-.806)<1e-6);
  const contact=[];
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)<.01501)contact.push(p.getZ(i));
  assert(Math.min(...contact)<-.05&&Math.max(...contact)>.05,'both skids or tracks must land');
  assert(geo.index.count/3<2200);
  geo.dispose();
}
console.log('Washer pair bounds and scout pickup orientations, contact points and mesh winding passed.');
