import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment} from '../client/render/patrolKit.js';
import {quarterItem} from '../client/render/quarterEquipment.js';
import {shape,BONE_COUNT} from '../client/render/people.js';
import {kitLook} from '../client/render/studio.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS} from '../shared/items/registry.js';

const sizes={'rig-quartermaster':[1.1178,1.2006,.31],'bag-climber':[.537222,.790794,.36],'rig-ferry':[.561574,.599534,.26]};
assert.deepEqual(Object.keys(ITEMS).filter(quarterItem).sort(),Object.keys(sizes).sort());
function fitted(id,armoured) {
  const b=new Builder();
  let n=0;
  b.hang=([bone])=>{assert.equal(bone,1);n++;};
  wearPatrol(b,id,1,armoured);
  assert.equal(n*3,b.p.length);
  assert.equal(n*3,b.c.length);
  assert.equal(n*2,b.uv.length);
  assert.ok(b.i.every(k=>k>=0&&k<n));
  assert.ok(b.p.every(Number.isFinite));
  for(let i=0;i<b.n.length;i+=3)assert.ok(Math.abs(Math.hypot(...b.n.slice(i,i+3))-1)<1e-5);
  return {points:Array.from({length:n},(_,i)=>b.p.slice(i*3,i*3+3)),triangles:b.i.length/3};
}
for(const [id,[x,z,y]] of Object.entries(sizes)){
  const d=ITEMS[id];
  assert.ok(fieldEquipment(id));
  const a=droppedItem(d,0,-.26),b=droppedItem(d,0,.42);
  assert.equal(a.geometry,b.geometry);
  assert.equal(a.material.map,null);
  assert.ok(a.castShadow&&a.receiveShadow);
  const g=a.geometry,{position,normal,uv}=g.attributes;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,extent=max.clone().sub(min);
  for(const key of ['x','y','z'])assert.ok(Math.abs(extent[key]-({x,y,z})[key])<1e-5);
  assert.ok(Math.abs(min.y-.015)<1e-6);
  assert.ok(Math.max(x,z)<=dropSpan(Math.max(d.w,d.h)));
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(g.index.array.every(k=>k<position.count));
  const finishes=new Set();
  for(let i=0;i<position.count;i++){
    finishes.add(uv.getX(i));
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5);
  }
  assert.ok(finishes.size>=3);
  const {points,triangles}=fitted(id,true);
  if(id==='bag-climber'){
    const loose=fitted(id,false).points;
    const back=p=>Math.min(...p.map(v=>v[0]));
    assert.ok(back(points)<back(loose)-.049);
    assert.ok(points.length>position.count);
    for(const s of [-1,1]){
      assert.ok(points.some(([x,y,z])=>x>.15&&y>1.2&&z*s>.1));
      assert.ok(loose.some(([x,y,z])=>x>0&&y>1.4&&z*s>.1));
    }
  }else{
    assert.ok(points.some(([x,y])=>x>.14&&y<.93));
    const halfWidth=Math.max(...points.map(v=>Math.abs(v[2])));
    if(id==='rig-quartermaster'){
      assert.ok(halfWidth>.30);
      for(const s of [-1,1])assert.ok(points.some(([,y,z])=>y>1.32&&s*z>.285));
    }else assert.ok(halfWidth<.23);
  }
  console.log(id,'drop',position.count,g.index.count/3,extent.toArray().map(v=>v.toFixed(6)),'worn',points.length,triangles);
  a.material.dispose();b.material.dispose();
}
releaseDrops();
for(const [id,rig,me,extra] of [
  ['carbine-line','rig-quartermaster',true,true],['smg-cutter','rig-quartermaster',true,false],
  ['smg-rattle','rig-ferry',true,false],['carbine-line','rig-ferry',true,true],
  ['carbine-line','rig-ferry',false,false],['carbine-line','rig-quartermaster',false,false]
]) {
  const lens=extra?{eyes:{id:'wear-snowblind-twin'},ears:{id:'wear-yard-monitor'}}:{};
  const equip={primary:{id},helmet:{id:'helm-liner'},...lens};
  const look=items=>kitLook({inv:{equip:items},wardrobe:newWardrobe()});
  const clothed=look({...equip,body:{id:rig},backpack:{id:'bag-climber'}}),base=look(equip);
  if(!me)clothed[1]=base[1]='guard';
  const actor=shape(clothed,me),control=shape(base,me);
  assert.equal(actor.tip,control.tip);
  assert.ok(actor.arrays.skinIndex.every(k=>k<BONE_COUNT));
  for(const attr of Object.values(actor.arrays))assert.ok(attr.every(Number.isFinite));
  if(me){
    // Head, goggles, weapon, magazine, upper arms, forearms and hands.
    const fixed=({arrays:a})=>a.position.filter((_,j)=>{
      const k=a.skinIndex[Math.floor(j/3)*4];return k===2||k===3||k>=10;
    });
    assert.deepEqual(fixed(actor),fixed(control));
  }
}
console.log('Passed Quartermaster, Climber and Ferry fit, footprint, lighting, hand and optics checks.');
