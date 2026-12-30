// Fitted equipment must appear in the public inspection as well as the local
// operator and remote packet. Verify the full vertex run, not a visual ID.
import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment} from '../client/render/patrolKit.js';
import {skyItem} from '../client/render/skyEquipment.js';
import {shape,BONE_COUNT,fittedArmLayout} from '../client/render/people.js';
import {kitLook,rosterLook} from '../client/render/studio.js';
import {inspection} from '../server/roster.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS,makeItem} from '../shared/items/registry.js';
import {treatmentFactor,outfit} from '../shared/items/outfit.js';

const specs={
  'helm-tarn':[[.38826716,.32376962,.43478289],(x,y,z)=>x<-.1&&y>1.74&&z<-.08],
  'helm-lock':[[.42579442,.36,.42940748],(x,y,z)=>x>.17&&y<1.57&&Math.abs(z)<.07],
  'helm-flint':[[.38152722,.18701139,.43636310],(x,y,z)=>x>.16&&y>1.63&&Math.abs(z)<.02],
  'bag-freight':[[1.46*50/60,.36860334,1.46*54/60],(x,y,z)=>x<-.26&&y>1.395&&z>.222],
  'helm-skylark':[[.36479345,.33656098,.40340006],(x,y,z)=>y>1.718&&Math.abs(z)>.01],
  'bag-parcel':[[.53237444,.35573541,.46375442],(x,y,z)=>x<-.348&&y>1.14&&z>.055]
};
assert.deepEqual(Object.keys(ITEMS).filter(skyItem).sort(),Object.keys(specs).sort());
const fixed=({arrays:a})=>a.position.filter((_,j)=>{
  const bone=a.skinIndex[Math.floor(j/3)*4];
  return bone===3||bone>=10;
});
function worn(id,plates){
  const mesh=new Builder();
  let count=0;
  const jointId=id.startsWith('helm-')?2:1;
  mesh.hang=([joint])=>{assert.equal(joint,jointId);count++;};
  wearPatrol(mesh,id,jointId,plates);
  assert.equal(count*3,mesh.p.length);
  assert.equal(count*3,mesh.n.length);
  assert.equal(count*3,mesh.c.length);
  assert.equal(count*2,mesh.uv.length);
  for(const a of [mesh.p,mesh.n,mesh.c,mesh.uv])assert(a.every(Number.isFinite));
  assert(mesh.i.every(j=>j>=0&&j<count));
  const points=Array.from({length:count},(_,j)=>{
    assert(Math.abs(Math.hypot(...mesh.n.slice(3*j,3*j+3))-1)<1e-5);
    return mesh.p.slice(3*j,3*j+3);
  });
  if(id==='helm-lock'){
    assert(mesh.uv.some((v,i)=>!(i%2)&&v===3),'glass');
    assert(points.some(([x,y])=>x<-.14&&y<1.46),'neck skirt');
  }else if(jointId===2){
    // The high cut shell must clear the under-helmet optics.
    for(const [x,y,z] of points)if(x>.09&&y>1.52&&Math.abs(z)<.076)assert(y>1.6,id+' eye aperture');
    for(const sign of [-1,1])assert(points.some(([x,y,z])=>y<1.457&&z*sign>.015),'chin yoke');
  }else for(const sign of [-1,1]){
    assert(points.some(([x,y,z])=>x>.12&&y>1.17&&z*sign>.11),'front harness');
    assert(points.some(([x,y,z])=>x>0&&y>(plates?1.44:1.4)&&z*sign>.1),'shoulder pad');
  }
  if(plates)for(const [,elbow,hand] of fittedArmLayout('carbine-line')){
    const v=hand.map((x,j)=>x-elbow[j]),dot=p=>v.reduce((sum,x,j)=>sum+x*p[j],0);
    for(const point of points){
      const q=point.map((x,j)=>x-elbow[j]),t=Math.min(1,Math.max(0,dot(q)/dot(v)));
      assert(Math.hypot(...q.map((x,j)=>x-t*v[j]))>.04,id+' forearm crossing');
    }
  }
  const positions=Float32Array.from(mesh.p);
  return {
    points,
    verify({arrays:a}){
      assert(a.skinIndex.every(k=>k<BONE_COUNT));
      const p=a.position;
      let found=0;
      for(let i=0;i+positions.length<=p.length;i+=3){
        if(p[i]===positions[0]&&p[i+1]===positions[1]&&positions.every((x,j)=>p[i+j]===x))found++;
      }
      assert.equal(found,1,id+' missing or duplicate fitted mesh');
    }
  };
}
for(const [id,[size,landmark]] of Object.entries(specs)){
  const item=ITEMS[id],a=droppedItem(item,0,-.4),b=droppedItem(item,0,.3);
  assert(fieldEquipment(id)&&skyItem(id));
  assert.equal(a.geometry,b.geometry);
  assert(a.castShadow&&a.receiveShadow&&a.material.depthTest);
  const g=a.geometry;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,extent=max.clone().sub(min).toArray();
  assert(size.every((x,j)=>Math.abs(x-extent[j])<1e-6),id+' pickup dimensions');
  assert(Math.abs(min.y-(id==='bag-freight'?.001:.015))<1e-6);
  assert(Math.max(...extent)<=dropSpan(Math.max(item.w,item.h)));
  const {position,normal,uv}=g.attributes;
  const finishes=new Set();
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  assert(g.index.array.every(i=>i>=0&&i<position.count));
  for(let j=0;j<position.count;j++){
    assert(Math.abs(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j))-1)<1e-5);
    finishes.add(uv.getX(j));
  }
  assert(finishes.size>=3);
  const plain=worn(id,false),loaded=worn(id,true);
  assert(plain.points.some(p=>landmark(...p)),id+' unique detail');
  assert(plain.points.length>position.count||item.type==="helmet");
  if(item.type==="helmet")assert.equal(outfit.find(p=>p.id===id).protection.face,id==="helm-lock"?"visor":"open");
  const helmet=item.type==='helmet';
  const back=({points})=>Math.min(...points.map(([x])=>x));
  assert(Math.abs(back(plain)-back(loaded)-(helmet?0:.053))<1e-6);
  const profile={xp:1,wardrobe:newWardrobe(),inv:{equip:{
    primary:makeItem('carbine-line'),helmet:makeItem(helmet?id:'helm-liner'),body:makeItem('rig-gantry'),
    eyes:makeItem('wear-snowblind-twin'),backpack:makeItem(helmet?"bag-day":id)
  }}};
  assert.equal(treatmentFactor(profile.inv.equip,'bag'),1);
  const card=JSON.parse(JSON.stringify(inspection(profile,false,profile.inv,null,{face:0})));
  const own=kitLook(profile),publicLook=rosterLook(card);
  assert.equal(publicLook[helmet?3:5],id);
  loaded.verify(shape(publicLook,true));
  loaded.verify(shape(own,false));
  const bare=[...own];bare[helmet?3:5]=null;
  const actor=shape(own,true),control=shape(bare,true);
  loaded.verify(actor);
  assert.equal(actor.tip,control.tip);
  assert.deepEqual(fixed(actor),fixed(control));
  plain.verify(shape([83,'scav','smg-cutter',helmet?id:null,null,helmet?null:id,null,1,[],11657900],false));
  console.log(id,position.count,'ground vertices',g.index.count/3,'triangles',plain.points.length,'worn vertices');
  a.material.dispose();b.material.dispose();
}
releaseDrops();
console.log('Freight, Skylark, Parcel, Tarn, Lockkeeper and Flint passed. Worn, loose, squad inspection and forearm fit verified.');
