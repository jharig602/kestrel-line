import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment,wearParcelGlove} from '../client/render/patrolKit.js';
import {driftItem} from '../client/render/driftEquipment.js';
import {shape,BONE_COUNT,fittedArmLayout} from '../client/render/people.js';
import {kitLook,rosterLook} from '../client/render/studio.js';
import {inspection} from '../server/roster.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS,makeItem} from '../shared/items/registry.js';
import {wearSlots} from '../shared/items/lineSupply.js';

const spans={
  'bag-courier':[.85333333,.36588536,.9216],
  'wear-drift-hood':[.56828606,.22,.588],
  'wear-coal-scarf':[.588,.21992059,.41907033],
  'wear-whistle-earhooks':[.588,.22,.54498738],
  'wear-canvas-walkers':[.806,.22,.59933013],
  'wear-parcel-gloves':[.588,.22,.48733041],
  'wear-cut-glasses':[.588,.1728137,.18424512],
  'rig-quay':[.83626667,.24774443,.9216],
  'wear-blast-visor':[.588,.17270529,.28685689],
  'wear-horizon-muffs':[.588,.22,.51052022],
  'wear-slate-shades':[.588,.17312986,.2186275],
  'wear-frost-wrap':[.588,.21992059,.41907033]
};
assert.deepEqual(Object.keys(ITEMS).filter(driftItem).sort(),Object.keys(spans).sort());
const slotOf=id=>ITEMS[id].slot||ITEMS[id].type;
const active=(look,id)=>{
  const slot=slotOf(id);
  return slot==='body'?look[4]:slot==='backpack'?look[5]:look[12][wearSlots.indexOf(slot)];
};
function model(id,bone,armoured=false,z=0,hand=null,side=1){
  const b=new Builder(),joints=[];
  b.hang=x=>joints.push(x);
  if(hand)wearParcelGlove(b,bone,hand,side,armoured);
  else wearPatrol(b,id,bone,armoured,z);
  const count=joints.length;
  assert.equal(count*3,b.p.length);assert.equal(count*3,b.n.length);
  assert.equal(count*3,b.c.length);assert.equal(count*2,b.uv.length);
  for(const a of [b.p,b.n,b.c,b.uv])assert(a.every(Number.isFinite));
  assert(b.i.every(j=>j>=0&&j<count));
  assert(joints.every(j=>j[0]===bone));
  if(z){
    assert(joints.every(j=>j[1]===bone-1&&j[2]>=0&&j[2]<=1));
    assert(joints.some(j=>j[2]>.1&&j[2]<.9),'ankle bend');
  }
  const points=Array.from({length:count},(_,j)=>{
    assert(Math.abs(Math.hypot(...b.n.slice(3*j,3*j+3))-1)<1e-5,id+' unit normals');
    return b.p.slice(3*j,3*j+3);
  });
  const slot=slotOf(id);
  if(slot==='eyes'){
    assert(b.uv.some((v,i)=>i%2===0&&v===3),'lens finish');
    for(const side of [-1,1])assert(points.some(([x,y,z])=>x>.12&&y>1.56&&z*side>.03));
  }
  if(slot==='ears')for(const side of [-1,1])assert(points.some(([x,y,z])=>Math.abs(x)<.04&&y>1.54&&z*side>.1));
  if(slot==='face')assert(!points.some(([x,y,z])=>x>.104&&Math.abs(z)<.057&&y>1.549&&y<1.599),'eye aperture');
  if(hand)assert(points.every(p=>Math.hypot(...p.map((v,j)=>v-hand[j]))<.121),id+' grip');
  if(bone===1)for(const [,elbow,hand] of fittedArmLayout('carbine-line')){
    const v=hand.map((x,j)=>x-elbow[j]),dot=p=>v.reduce((sum,x,j)=>sum+x*p[j],0);
    for(const p of points){
      const q=p.map((x,j)=>x-elbow[j]),u=Math.min(1,Math.max(0,dot(q)/dot(v)));
      assert(Math.hypot(...q.map((x,j)=>x-u*v[j]))>.04,id+' forearm crossing');
    }
  }
  const pos=Float32Array.from(b.p);
  return {count,triangles:b.i.length/3,check({arrays:a}){
    let found=0;
    for(let j=0;j+pos.length<=a.position.length;j+=3){
      if(a.position[j]===pos[0]&&a.position[j+1]===pos[1]&&pos.every((x,k)=>a.position[j+k]===x)){
        for(let i=0;i<count;i++){
          const k=4*(j/3+i);
          assert.equal(a.skinIndex[k],bone);
          if(z)assert(Math.abs(a.skinWeight[k+1]-joints[i][2])<1e-6);
        }
        found++;
      }
    }
    assert.equal(found,1,id+' fitted once');
  }};
}
// The palm is fitted to the gun it holds, and hangs from a wrist of its own.
function mounted(id,look,hold){
  const slot=slotOf(id);
  if(slot==='feet')return [model(id,6,false,.1),model(id,9,false,-.1)];
  if(slot==='hands')return fittedArmLayout(look[2],undefined,hold).map(([, ,hand,s])=>model(id,s===1?16:17,
    true,0,hand,s));
  if(slot==='body'||slot==='backpack')return [model(id,1,slot==='backpack'&&!!look[4])];
  return [model(id,2,!!look[3])];
}
function verify(ids,gun,helmet=false,full=false){
  const equip={primary:makeItem(gun)};
  if(helmet)equip.helmet=makeItem('helm-liner');
  for(const id of ids)equip[slotOf(id)]=makeItem(id);
  const profile={xp:1,wardrobe:newWardrobe(),inv:{equip}};
  const card=JSON.parse(JSON.stringify(inspection(profile,false,profile.inv,null,{face:0})));
  const own=kitLook(profile),publicLook=rosterLook(card);
  const list=[shape(own,true),shape(own,false),shape(publicLook,true)];
  if(full){
    const ai=[...own];ai[1]='scav';ai[10]=null;list.push(shape(ai,false));
  }
  for(const a of list){
    assert(a.arrays.skinIndex.every(k=>k<BONE_COUNT));
    assert(a.arrays.skinWeight.every(Number.isFinite));
  }
  for(const id of ids){
    assert.equal(active(own,id),id);assert.equal(active(publicLook,id),id);
    const parts=mounted(id,own,list[0].mounts.hold);
    for(const p of parts)for(const a of list)p.check(a);
    if(ids.length===1)console.log(id,'worn vertices / triangles',parts[0].count,parts[0].triangles);
  }
}
for(const [id,size] of Object.entries(spans)){
  const item=ITEMS[id],a=droppedItem(item,0,-.4),b=droppedItem(item,0,.3);
  assert(fieldEquipment(id)&&driftItem(id));
  assert.equal(a.geometry,b.geometry);
  assert(a.castShadow&&a.receiveShadow&&a.material.depthTest);
  const g=a.geometry;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,extent=max.clone().sub(min).toArray();
  assert(size.every((x,j)=>Math.abs(x-extent[j])<1e-6),id+' pickup dimensions');
  assert(Math.abs(min.y-(['bag-courier','rig-quay'].includes(id)?.001:.015))<1e-6);
  assert(Math.max(...extent)<=dropSpan(Math.max(item.w,item.h))+.000001);
  const {position,normal,uv}=g.attributes;
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  assert(g.index.array.every(i=>i>=0&&i<position.count));
  const finishes=new Set();
  for(let j=0;j<position.count;j++){
    assert(Math.abs(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j))-1)<1e-5,id+' normal');
    finishes.add(uv.getX(j));
  }
  assert(finishes.size>=2,id+' material differentiation');
  a.material.dispose();b.material.dispose();
  verify([id],'carbine-line');
}
verify(['rig-quay','bag-courier','wear-drift-hood','wear-blast-visor','wear-horizon-muffs','wear-canvas-walkers','wear-parcel-gloves'],'smg-cutter',true,true);
verify(['wear-coal-scarf','wear-cut-glasses','wear-whistle-earhooks','wear-canvas-walkers','wear-parcel-gloves'],'pistol-zarya',false,true);
verify(['wear-frost-wrap','wear-slate-shades'],'carbine-line',true,true);
releaseDrops();
console.log('Twelve fitted models and three combined loadouts passed. Aiming hand, support grip, layering and roster verified.');
