import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment} from '../client/render/patrolKit.js';
import {porcelainItem} from '../client/render/porcelainEquipment.js';
import {shape,BONE_COUNT,fittedArmLayout} from '../client/render/people.js';
import {kitLook,rosterLook} from '../client/render/studio.js';
import {inspection} from '../server/roster.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS,makeItem} from '../shared/items/registry.js';

const specs={
  'rig-porcelain':[.5615744,.36,.5995344],
  'helm-switchyard':[.45499441,.36,.48558143],
  'rig-pathfinder':[.67180377,.36,.59004444],
  'rig-stoker':[.65063441,.36,.72947443],
  'rig-sorter':[.5615744,.36,.5812844],
  'rig-underpass':[.5615744,.36,.5995344],
  'helm-foundry':[.40278479,.36,.47101748],
  'helm-brakeman':[.34227604,.16518441,.43744963],
  'helm-rivet':[.42669228,.36,.45579243],
  'helm-patrol':[.65823333,.32915963,.7254],
  'rig-revetment':[1.1178,.24096455,1.035],
  'wear-needle-soles':[.806,.22,.69605392]
};
assert.deepEqual(Object.keys(ITEMS).filter(porcelainItem).sort(),Object.keys(specs).sort());
const fixed=({arrays:a})=>a.position.filter((_,j)=>{
  const k=a.skinIndex[Math.floor(j/3)*4];return k===3||k>=10;
});
function worn(id,bone,z=0){
  const b=new Builder(),joints=[];
  b.hang=j=>joints.push(j);
  wearPatrol(b,id,bone,false,z);
  const count=joints.length;
  assert.equal(count*3,b.p.length);
  assert.equal(count*3,b.n.length);
  assert.equal(count*3,b.c.length);
  assert.equal(count*2,b.uv.length);
  for(const a of [b.p,b.n,b.c,b.uv])assert(a.every(Number.isFinite));
  assert(b.i.every(j=>j>=0&&j<count));
  assert(joints.every(j=>j[0]===bone));
  if(z){
    assert(joints.every(j=>j[1]===bone-1&&j[2]>=0&&j[2]<=1));
    assert(joints.some(j=>j[2]===1)&&joints.some(j=>j[2]===0));
    assert(joints.some(j=>j[2]>.1&&j[2]<.9),'flexible ankle');
  }
  const points=Array.from({length:count},(_,j)=>{
    assert(Math.abs(Math.hypot(...b.n.slice(3*j,3*j+3))-1)<1e-5,id+' unit normals');
    return b.p.slice(3*j,3*j+3);
  });
  let distance=Infinity;
  if(bone===1){
    for(const s of [-1,1]){
      assert(points.some(([x,y,z])=>x>.11&&y>1.16&&s*z>.08),id+' front');
      assert(points.some(([x,y,z])=>x<-.12&&s*z>.05),id+' back');
      assert(points.some(([x,y,z])=>Math.abs(x)<.05&&y>1.41&&s*z>.1),id+' shoulder');
    }
    for(const [,elbow,hand] of fittedArmLayout('carbine-line')){
      const v=hand.map((x,j)=>x-elbow[j]),dot=p=>v.reduce((sum,x,j)=>sum+x*p[j],0);
      for(const p of points){
        const q=p.map((x,j)=>x-elbow[j]),u=Math.min(1,Math.max(0,dot(q)/dot(v)));
        distance=Math.min(distance,Math.hypot(...q.map((x,j)=>x-u*v[j])));
      }
    }
    assert(distance>.04,id+' forearm clearance '+distance);
  }else if(bone===2){
    assert(points.some(([x,h])=>h>1.7),id+' crown');
    assert.equal(b.uv.some((x,i)=>!(i%2)&&x===3),id==='helm-switchyard',id+' own lens');
    if(id!=='helm-switchyard')for(const [x,y,z] of points){
      if(x>.102&&y>1.54&&Math.abs(z)<.06)assert(y>1.599,id+' eye aperture');
    }
  }
  const pos=Float32Array.from(b.p);
  return {count,triangles:b.i.length/3,distance,check({arrays:a}){
    assert(a.skinIndex.every(k=>k<BONE_COUNT));
    let seen=0;
    for(let j=0;j+pos.length<=a.position.length;j+=3){
      if(a.position[j]===pos[0]&&a.position[j+1]===pos[1]&&pos.every((x,k)=>a.position[j+k]===x)){
        for(let i=0;i<count;i++){
          const k=4*(j/3+i);
          assert.equal(a.skinIndex[k],bone);
          if(z)assert(Math.abs(a.skinWeight[k+1]-joints[i][2])<1e-6);
        }
        seen++;
      }
    }
    assert.equal(seen,1,id+' fitted once');
  }};
}
const vertexCounts=new Set();
for(const [id,size] of Object.entries(specs)){
  const item=ITEMS[id],a=droppedItem(item,0,-.4),b=droppedItem(item,0,.3);
  assert(fieldEquipment(id)&&porcelainItem(id));
  assert.equal(a.geometry,b.geometry);
  assert(a.castShadow&&a.receiveShadow&&a.material.depthTest);
  const g=a.geometry;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,extent=max.clone().sub(min).toArray();
  assert(size.every((x,j)=>Math.abs(x-extent[j])<1e-6),id+' pickup dimensions');
  assert(Math.abs(min.y-(['helm-patrol','rig-revetment'].includes(id)?.001:.015))<1e-6);
  assert(Math.max(...extent)<=dropSpan(Math.max(item.w,item.h))+.000001);
  const {position,normal,uv}=g.attributes;
  vertexCounts.add(position.count);
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  assert(g.index.array.every(i=>i>=0&&i<position.count));
  const finishes=new Set();
  for(let j=0;j<position.count;j++){
    assert(Math.abs(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j))-1)<1e-5,id+' normal');
    finishes.add(uv.getX(j));
  }
  assert(finishes.size>=3,id+' material differentiation');
  const slot=item.slot==='feet'?'feet':item.type;
  const models=slot==='feet'?[worn(id,6,.1),worn(id,9,-.1)]:[worn(id,slot==='helmet'?2:1)];
  const profile={xp:1,wardrobe:newWardrobe(),inv:{equip:{
    primary:makeItem('carbine-line'),helmet:makeItem('helm-liner'),backpack:makeItem('bag-parcel'),[slot]:makeItem(id)
  }}};
  const card=JSON.parse(JSON.stringify(inspection(profile,false,profile.inv,null,{face:0})));
  const own=kitLook(profile),publicLook=rosterLook(card);
  const active=l=>slot==='feet'?l[12][4]:l[slot==='body'?4:3];
  assert.equal(active(own),id);assert.equal(active(publicLook),id);
  const actor=shape(own,true),remote=shape(own,false),studio=shape(publicLook,true);
  const ai=[...own];ai[1]=slot==='helmet'?'guard':'scav';ai[10]=null;
  const npc=shape(ai,false);
  for(const m of models)for(const a of [actor,remote,studio,npc])m.check(a);
  const plain=structuredClone(own);
  if(slot==='feet')plain[12][4]=null;else plain[slot==='body'?4:3]=null;
  const control=shape(plain,true);
  assert.equal(actor.tip,control.tip);
  assert.deepEqual(fixed(actor),fixed(control));
  console.log(id,position.count,g.index.count/3,models[0].count,models[0].triangles,
    Number.isFinite(models[0].distance)?Math.round(models[0].distance*1000):'-');
  a.material.dispose();b.material.dispose();
}
assert.equal(vertexCounts.size,12);
releaseDrops();
console.log('Twelve models passed. Ground, worn, roster, NPC, arm and ankle weights verified.');
