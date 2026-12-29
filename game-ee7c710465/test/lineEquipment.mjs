import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment} from '../client/render/patrolKit.js';
import {lineItem} from '../client/render/lineEquipment.js';
import {kitLook} from '../client/render/studio.js';
import {shape,BONE_COUNT} from '../client/render/people.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS} from '../shared/items/registry.js';

const pieces={'rig-canvas':['body',.713,.205],'bag-line':['backpack',.86,.36],'helm-liner':['helmet',.538,.224]};
assert.deepEqual(Object.keys(ITEMS).filter(lineItem).sort(),Object.keys(pieces).sort());
function fit(id,vest){
  const b=new Builder(),bone=id==='helm-liner'?2:1;
  let n=0;
  b.hang=([joint])=>{ assert.equal(joint,bone);n++; };
  wearPatrol(b,id,bone,vest);
  assert.equal(b.p.length,n*3);
  assert.equal(b.uv.length,n*2);
  assert.equal(b.c.length,n*3);
  assert.ok(b.i.every(k=>k<n));
  assert.ok(b.p.every(Number.isFinite));
  for(let i=0;i<b.p.length;i+=3)assert.ok(Math.abs(Math.hypot(...b.n.slice(i,i+3))-1)<1e-5);
  return b;
}
function points(mesh){
  return Array.from({length:mesh.p.length/3},(_,i)=>mesh.p.slice(i*3,i*3+3));
}
const equipped={};
for(const [id,[slot,span,h]] of Object.entries(pieces)){
  assert.ok(fieldEquipment(id));
  const item=ITEMS[id],drop=droppedItem(item,0,-.2),copy=droppedItem(item,0,.6);
  const g=drop.geometry;
  assert.equal(g,copy.geometry);
  assert.ok(drop.castShadow&&drop.receiveShadow);
  assert.equal(drop.material.map,null);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,extent=Math.max(max.x-min.x,max.z-min.z);
  assert.ok(Math.abs(extent-span)<1e-5 && extent<=dropSpan(Math.max(item.w,item.h)));
  assert.ok(Math.abs(min.y-.015)<1e-5 && max.y<=.015+h+.00001);
  const {normal,uv}=g.attributes;
  assert.ok(g.index.array.every(i=>i<normal.count));
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  const kinds=new Set();
  for(let i=0;i<normal.count;i++){
    kinds.add(uv.getX(i));
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5);
  }
  assert.ok(kinds.size>=3);
  const fitted=fit(id,true),worn=points(fitted);
  if(slot==='helmet'){
    assert.equal(drop.material.metalness,0);
    assert.equal(drop.material.roughness,.88);
    // No cotton in the eye aperture or across the stock optical seal.
    const brow=worn.filter(([x,,z])=>x>.063&&Math.abs(z)<.096);
    assert.ok(brow.length>120 && brow.every(([,y])=>y>1.612));
    const height=Math.max(...worn.map(p=>p[1]));
    assert.ok(height>1.69 && height<1.721);
    assert.ok(worn.some(([x,y])=>x<-.08&&y<1.52));
  }
  if(slot==='backpack'){
    const empty=points(fit(id,false));
    const back=pts=>Math.min(...pts.map(p=>p[0]));
    assert.ok(back(worn)<back(empty)-.04);
    assert.ok(empty.some(([x,y])=>x>0&&y>1.4));
    assert.ok(worn.some(([x,y])=>x>.15&&y>1.2));
    assert.ok(worn.length>normal.count);
  }
  if(slot==='body'){
    assert.ok(worn.every(([,y])=>y>.98));
    for(const side of [-1,1])assert.ok(worn.some(([x,y,z])=>y>1.4&&z*side>.115));
  }
  console.log(id,normal.count,g.index.count/3,'ground',max.clone().sub(min).toArray().map(x=>x.toFixed(4)),
    worn.length,fitted.i.length/3,'worn');
  equipped[slot]={id};
  drop.material.dispose();copy.material.dispose();
}
releaseDrops();
for(const [id,me,optics] of [['carbine-line',true,false],['smg-cutter',true,false],['smg-rattle',true,false],
  ['carbine-line',true,true],['carbine-line',false,false]]){
  const primary={id},wardrobe=newWardrobe();
  const worn=optics?{eyes:{id:'wear-snowblind-twin'},ears:{id:'wear-yard-monitor'},face:{id:'wear-ash-filter'}}:{};
  const dressed=kitLook({inv:{equip:{primary,...equipped,...worn}},wardrobe});
  const basic=kitLook({inv:{equip:{primary,...worn}},wardrobe});
  if(!me)dressed[1]=basic[1]='guard';
  const result=shape(dressed,me),raw=shape(basic,me);
  assert.equal(result.tip,raw.tip);
  const a=result.arrays;
  assert.ok(a.skinIndex.every(i=>i<BONE_COUNT));
  for(const attr of Object.values(a))assert.ok(attr.every(Number.isFinite));
  if(me){
    const held=m=>m.arrays.position.filter((x,j)=>{
      const k=m.arrays.skinIndex[Math.floor(j/3)*4];return k===3||k>=10;
    });
    assert.deepEqual(held(result),held(raw));
    if(optics){
      // Locate both Snowblind lenses on the head bone. The recessed centres
      // sit 1 mm behind the focus rings, 84 mm apart across the bridge.
      for(const side of [-1,1]){
        let centre=0,rim=0;
        for(let j=0;j<a.position.length;j+=3){
          if(a.skinIndex[j/3*4]!==2)continue;
          const x=a.position[j],r=Math.hypot(a.position[j+1]-1.570,a.position[j+2]-side*.042);
          if(Math.abs(x-.226)<.0001&&r<.001)centre++;
          if(Math.abs(x-.227)<.0001&&Math.abs(r-.032)<.0001)rim++;
        }
        assert(centre>=20&&rim>=20,'Snowblind Twin lens or rim missing on side '+side);
      }
    }
  }
}
console.log('Passed Line Pack, Canvas Work Rig and Cotton Liner drop, fit, optics and arm checks.');
