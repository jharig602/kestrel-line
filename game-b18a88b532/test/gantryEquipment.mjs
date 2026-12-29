// Compare the live pickup and the exact fitted vertex run. This guards
// against the equipment registry silently selecting the old fallback
// for teammates, or drawing the generic straps over the new harness.
import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment} from '../client/render/patrolKit.js';
import {gantryItem} from '../client/render/gantryEquipment.js';
import {shape,BONE_COUNT,fittedArmLayout} from '../client/render/people.js';
import {inspection} from '../server/roster.js';
import {kitLook,rosterLook} from '../client/render/studio.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS,makeItem} from '../shared/items/registry.js';

const bounds={
  'rig-gantry':[.7163344,.36,.5995344],
  'bag-ticket':[.4637544,.2711068,.4357811],
  'bag-toolbox':[.6791038,.36,.5542744]
};
const mounted=new Map();
function fitted(id,armour){
  const b=new Builder();
  let joints=0;
  b.hang=([joint])=>{assert.equal(joint,1);joints++;};
  wearPatrol(b,id,1,armour);
  for(const a of [b.p,b.c,b.n]){
    assert.equal(a.length,3*joints);
    assert(a.every(Number.isFinite));
  }
  assert.equal(b.uv.length,2*joints);
  assert(b.i.every(k=>k>=0&&k<joints));
  const points=Array.from({length:joints},(_,i)=>{
    assert(Math.abs(Math.hypot(...b.n.slice(i*3,i*3+3))-1)<1e-5);
    return b.p.slice(i*3,i*3+3);
  });
  mounted.set(id+armour,new Float32Array(b.p));
  return points;
}
for(const [id,dimensions] of Object.entries(bounds)){
  assert(fieldEquipment(id)&&gantryItem(id));
  const item=ITEMS[id],a=droppedItem(item,0,-.46),other=droppedItem(item,0,.68);
  assert(a.castShadow && a.receiveShadow && a.material.depthTest);
  assert.equal(a.geometry,other.geometry);
  const g=a.geometry;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,extents=max.clone().sub(min).toArray();
  for(let j=0;j<3;j++)assert(Math.abs(extents[j]-dimensions[j])<1e-6,id+' pickup size');
  assert(Math.abs(min.y-.015)<1e-6);
  assert(Math.max(...dimensions)<=dropSpan(Math.max(item.w,item.h)));
  const {uv,normal,position}=g.attributes;
  assert(g.index.array.every(k=>k>=0&&k<position.count));
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  const materials=new Set();
  for(let j=0;j<position.count;j++){
    materials.add(uv.getX(j));
    assert(Math.abs(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j))-1)<1e-5);
  }
  assert(materials.size>=3,id+' material separation');
  const bare=fitted(id,false),loaded=fitted(id,true);
  if(id==='rig-gantry'){
    for(const sign of [-1,1]){
      assert(bare.some(([x,y,z])=>y>1.39&&z*sign>.24),'missing steel yoke');
      assert(bare.some(([x,y,z])=>x>.2&&y<1.15&&z*sign>.07),'missing magazine pouch');
    }
    assert(bare.some(([x,y,z])=>x>.085&&z<-.15&&y>1.42),'missing whip');
  }else{
    const rear=pts=>Math.min(...pts.map(([x])=>x));
    assert(rear(loaded)<rear(bare)-.05);
    for(const sign of [-1,1]){
      assert(loaded.some(([x,y,z])=>x>.12&&y>1.04&&sign*z>.05),'strap path');
      if(id==='bag-toolbox')assert(loaded.some(([x,y,z])=>x>0&&y>1.44&&sign*z>.1),'pack yoke');
    }
    // A direct diagonal over the magazines used to run through the
    // forearm. Keep the armoured sling outside its central 40 mm.
    for(const [,elbow,hand] of fittedArmLayout('carbine-line')){
      const v=hand.map((x,j)=>x-elbow[j]);
      const dot=p=>v.reduce((d,x,j)=>d+x*p[j],0);
      for(const point of loaded){
        const q=point.map((x,j)=>x-elbow[j]);
        const t=Math.min(1,Math.max(0,dot(q)/dot(v)));
        assert(Math.hypot(...q.map((x,j)=>x-t*v[j]))>.04,id+' forearm crossing');
      }
    }
    assert(position.count<loaded.length);
  }
  console.log(id,position.count,'ground vertices',g.index.count/3,'triangles',loaded.length,'worn vertices');
  a.material.dispose();other.material.dispose();
}
releaseDrops();
function hasRun(actor,id,armour){
  const positions=actor.arrays.position,mesh=mounted.get(id+armour);
  for(let j=0;j+mesh.length<=positions.length;j+=3){
    if(positions[j]!==mesh[0]||positions[j+1]!==mesh[1]||positions[j+2]!==mesh[2])continue;
    if(mesh.every((v,i)=>v===positions[i+j]))return true;
  }
  return false;
}
for(const [me,kind,gun,body,pack] of [
  [true,'player','smg-cutter',true,'bag-toolbox'],
  [false,'player','rifle-drift',true,'bag-ticket'],
  [false,'guard','carbine-marker',true,'bag-toolbox'],
  [false,'scav','shotgun-farm',false,'bag-ticket']
]){
  const look=kitLook({inv:{equip:{primary:{id:gun},helmet:{id:'helm-signals'}}},wardrobe:newWardrobe()});
  look[1]=kind;
  if(kind!=='player')look[10]=null;
  const bare=shape(look,me);
  if(body)look[4]='rig-gantry';
  look[5]=pack;
  const actor=shape(look,me);
  assert.equal(actor.tip,bare.tip);
  assert(hasRun(actor,pack,body),kind+' '+pack);
  if(body)assert(hasRun(actor,'rig-gantry',false),kind+' vest');
  assert(actor.arrays.skinIndex.every(i=>i<BONE_COUNT));
  // The weapon, magazine and hands keep their original bones.
  const fixed=({arrays:a})=>a.position.filter((_,j)=>{
    const k=a.skinIndex[Math.floor(j/3)*4];return k===2||k===3||k>=10;
  });
  assert.deepEqual(fixed(actor),fixed(bare));
}
// Confirm that a serialized squad inspection gives the same meshes as
// the private kit. The comparison includes the supplied weapon and optics.
for(const pack of ['bag-ticket','bag-toolbox']){
  const profile={xp:1,wardrobe:newWardrobe(),inv:{equip:{
    primary:makeItem('carbine-line'),body:makeItem('rig-gantry'),backpack:makeItem(pack),
    helmet:makeItem('helm-signals'),eyes:makeItem('wear-snowblind-twin')
  }}};
  const publicCard=JSON.parse(JSON.stringify(inspection(profile,false,profile.inv,null,{face:0})));
  const publicLook=rosterLook(publicCard),privateLook=kitLook(profile);
  for(const i of [2,3,4,5,8,10,11,12])assert.deepEqual(publicLook[i],privateLook[i]);
  const actor=shape(publicLook,true);
  assert(hasRun(actor,'rig-gantry',false)&&hasRun(actor,pack,true));
}
console.log('Gantry Plate Rig, Ticket Satchel and Waypost Patrol Pack passed. Local, teammate, guard and scav verified.');
