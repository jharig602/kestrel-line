import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {wearPatrol,wearParcelGlove,fieldEquipment} from '../client/render/patrolKit.js';
import {wearFinish} from '../client/render/wearFinish.js';
import {shape,makePerson,initPeople,BONE_COUNT,forgetPeople} from '../client/render/people.js';
import {fittingModel} from '../client/render/fittingModels.js';
import {hasInfrared,paintInfrared} from '../client/ui/infraredArt.js';

const heads=['l-goggles','l-visor','supply-welding-hood','l-headset','l-scarf'];
const optics=['wear-lampwick-mono','wear-snowblind-twin','wear-starling-array'];
const found=[...heads,'l-mittens','st-boots'];
const look=(eye,mask=null,ear=null,glove=null,shoe=null)=>[3,'player','carbine-line','helm-liner',null,null,null,1,[],14,null,null,[ear,mask,eye,glove,shoe]];
for(const id of found){
 assert.equal(wearFinish(id).recovered,true);
 assert.equal(!!fieldEquipment(id),false,'keep original loose equipment');
}
for(const id of [...found,...optics]){
 for(const side of [-1,1]){
  const b=new Builder(),bind=[];
  b.hang=data=>bind.push(data);
  if(id==='l-mittens')wearParcelGlove(b,side>0?11:13,[.2,1.23,.12*side],side,side<0,id);
  else if(id==='st-boots')wearPatrol(b,id,side>0?6:9,false,.1*side);
  else wearPatrol(b,id,2,side>0);
  assert.equal(bind.length*3,b.p.length);
  assert.equal(b.n.length,b.p.length);
  for(const arr of [b.p,b.n,b.c,b.uv,b.i])assert(arr.every(Number.isFinite),id);
  assert(b.i.every(k=>k>=0&&k<bind.length));
  assert(b.i.length>120&&b.i.length/3<9000,id+' triangle budget');
  for(let k=0;k<b.n.length;k+=3)assert(Math.abs(Math.hypot(...b.n.slice(k,k+3))-1)<1e-5,id+' normal');
  if(id==='st-boots')assert(bind.some(([j,s,w])=>s===j-1&&w>0&&w<1));
  if(optics.includes(id)){
   let channels=0;
   for(let j=b.visor[0];j<b.visor[1];j++)if(b.uv[2*j]===3&&b.uv[2*j-2]!==3){
    assert(b.p[j*3]>.2);channels++;
   }
   assert.equal(channels,[1,2,4][optics.indexOf(id)],id);
   assert(b.visor[0]>0&&b.visor[1]===bind.length);
  }
 }
}
const samples=[look('l-goggles','l-scarf','l-headset','l-mittens','st-boots'), look('l-visor'),look(null,'supply-welding-hood')];
for(const l of samples){
 const {arrays}=shape(l,true);
 assert(arrays.position.every(Number.isFinite)&&arrays.skinIndex.every(i=>i<BONE_COUNT));
}
const scene=new THREE.Scene();
initPeople([0]);
const frame=(p,nvg)=>{
 p.update({x:0,y:0,z:0,stance:0,aim:0,nvg},.05);
 scene.updateMatrixWorld(true);
 p.mesh.skeleton.update();
 assert(p.mesh.skeleton.boneMatrices.every(Number.isFinite));
};
for(const id of optics){
 const p=makePerson(scene,look(id),{me:true});
 const q=makePerson(scene,look(id),{me:true});
 const g=p.mesh.geometry,j=p.mesh.skeleton.bones[BONE_COUNT];
 assert.equal(j.parent,p.mesh.skeleton.bones[2]);
 assert.equal(g,q.mesh.geometry);
 frame(p,true);frame(q,false);
 assert.equal(j.rotation.z,0);
 assert.equal(q.mesh.skeleton.bones[BONE_COUNT].rotation.z,Math.PI/2);
 frame(p,false);assert(j.rotation.z>0&&j.rotation.z<Math.PI/2);
 for(let i=0;i<10;i++)frame(p,false);
 assert(j.rotation.z>1.56);
 assert.equal(p.mesh.geometry,g);
 p.dress(look(null));frame(p,false);
 assert(!p.mesh.geometry.attributes.skinIndex.array.includes(BONE_COUNT));
 p.remove();q.remove();
}
forgetPeople();
const seen=new Set();
for(const id of ['fit-nocturne-ir-laser','fit-umbral-ir-lamp']){
 assert(hasInfrared(id));
 const model=compact=>fittingModel({id},0,0,132,compact);
 const full=model(false),small=model(true);
 assert(full.length>small.length&&small.length>100);
 for(const kit of [full,small]){
  assert(kit.every(f=>f.pts.flat().every(Number.isFinite)));
  assert.equal(kit.filter(f=>f.lens).length,1);
 }
 const calls=[];
 const g=new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):(...a)=>calls.push([k,...a])});
 assert(paintInfrared(g,id,288,144));
 assert.equal(calls.at(-1)[0],'restore');
 seen.add(JSON.stringify(calls));
}
assert.equal(seen.size,2);
assert.equal(paintInfrared(null,'fit-sulfur-laser',0,0),false);
console.log('Seven recovered outfits, 1/2/4 night channels, independent animated pivots and both IR assemblies and portraits passed.');
