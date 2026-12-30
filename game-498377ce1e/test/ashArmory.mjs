import assert from 'node:assert/strict';
import {ITEMS,itemsWhere,fitsPart} from '../shared/items/registry.js';
import {fieldModel,partModel,magazineModel} from '../client/ui/fieldModels.js';
import {appearance,heldWeapon} from '../client/render/weaponMesh.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {stowedGeometry} from '../client/render/studio.js';
import {weaponLengths} from '../client/render/people.js';
import {THREE as T} from '../client/render/surface.js';

const rifle='rifle-ash';
const size={
  'mod-skate':[[-7,41],[-27,2],[-13.4,13.4]],
  'mod-reed':[[-0.12,65.21],[-12,12],[-12,12]],
  'mod-talon':[[-0.12,43.21],[-13,13],[-13,13]],
  'reserve-smg-dart':[[118.6,198.4],[-94.8,-14],[-29.6,29.6]],
  'mod-bark':[[0,46],[-39,3],[-13.4,13.4]],
  'rifle-ash':[[0,587.27],[-46,24],[-24,26]],
  'mod-fern':[[0,46.73],[-11,13],[-12,12]],
  'reserve-smg-tug':[[115.5,201.5],[-119.25,-14],[-29.6,29.6]],
  'mod-cinder':[[0,41.73],[-9,13],[-11.8,11.8]],
  'reserve-rifle-breakwater':[[207,258],[-136,-14],[-10.8,10.8]],
  'mod-fins':[[-0.12,45.21],[-12,12],[-12,12]],
  'reserve-rifle-pike':[[236,275],[-91,-14],[-10.8,10.8]],
};
const axes={'mod-fern':[[0,0,6.7]],'mod-cinder':[[0,0,6.03]]};
const bounds=faces=>[0,1,2].map(i=>{
  const axis=faces.flatMap(f=>f.pts.map(p=>p[i]));
  return [Math.min(...axis),Math.max(...axis)].map(x=>+x.toFixed(5));
});
function dimensions(g){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  g.computeBoundingBox();
  const v=g.boundingBox.getSize(new T.Vector3());
  assert(v.x>0&&v.y>0&&v.z>0&&g.index.count>0);
  g.dispose();return v;
}
const close=(a,b,id)=>assert(Math.abs(a-b)<.00001,id+' expected '+b+' got '+a);
const shapes=new Set();
for(const [id,extent] of Object.entries(size)){
  const d=ITEMS[id],f=d.type==='mod'?partModel(id,true):d.gunId?magazineModel(d):fieldModel(appearance(id),false,false,true);
  assert.deepEqual(bounds(f),extent,id);
  assert(f.length>100&&f.length<3900);
  const mesh=hardware(d);dimensions(mesh);
  assert(mesh.boundingBox.min.y>=0,id);
  const pickup=droppedItem(d,null,.18);
  assert(pickup.castShadow&&pickup.receiveShadow,id);
  pickup.material.dispose();releaseDrops();
  shapes.add(JSON.stringify(f.map(a=>a.pts)));
  if(d.gunId){
    const item=appearance(d.gunId,[],'reserve');
    assert.equal(item.magazine.id,id);
    const seated=fieldModel(item,false,true,true).filter(f=>f.mag);
    assert.deepEqual(seated,f,id);
    assert(f.every(f=>!f.part&&f.mag));
  }
  if(axes[id]){
    const front=f.filter(u=>u.lens&&u.pts[0][0]>0);
    assert.equal(front.length,axes[id].length,id);
    for(const [i,lens] of front.entries()){
      const [cy,cz,r]=lens.lens,x=lens.pts[0][0];
      lens.lens.forEach((v,j)=>close(v,axes[id][i][j],id));
      for(const p of lens.pts)close(Math.hypot(p[1]-cy,p[2]-cz),r,id);
      for(const [px,y,z] of f.flatMap(face=>face.pts)){
        if(px>x+.0001)assert(Math.hypot(y-cy,z-cz)>=r-.0001,id+' obstructed aperture');
      }
    }
  }
}
assert.equal(shapes.size,12);
let held=0,mounts=0,glass=0,states=0;
const slots=[['mod-reed','mod-fern','mod-bark'],['mod-cinder','mod-skate','mod-fins'],['mod-talon']];
for(const d of itemsWhere(g=>g.type==='weapon')){
  const id=d.id,state=d.reserveId?'reserve':'standard';
  for(const group of slots){
    const mods=group.filter(k=>fitsPart(d,ITEMS[k]));
    if(!mods.length)continue;
    const input=appearance(id,mods,state);
    const faces=fieldModel(input,false,true);
    const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const end=heldWeapon(actor,id,mods,state,0,0,weaponLengths[id]);
    assert(end>0&&actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
    assert(actor.i.every(i=>i>=0&&3*i<actor.p.length));
    assert.equal(actor.bones.includes(14),Boolean(d.magId),id);
    assert.equal(actor.bones.filter(b=>b===14).length,faces.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
    assert.equal(actor.bones.length,faces.reduce((n,f)=>n+f.pts.length,0));
    const drop=hardware(d,mods,state);dimensions(drop);
    assert(drop.boundingBox.min.y>=0,id);
    const stowed=dimensions(stowedGeometry({id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:input.magazine?.id}));
    assert(stowed.x<weaponLengths[id]+.28&&stowed.y<.25&&stowed.z<.51,id);
    held++;
    for(const k of mods){
      const part=faces.filter(f=>f.part===k);
      assert(part.length>48&&part.every(f=>!f.mag),id+' '+k);
      if(axes[k]){
        const scale=d.sidearm?.77:1;
        const front=part.filter(f=>f.lens);
        assert.equal(front.length,axes[k].length);
        front.forEach((face,i)=>{
          const [cy,cz,r]=face.lens;
          close(r,axes[k][i][2]*scale,id+' '+k);
          close(cz,d.sidearm?23:26,id+' '+k);
          close(cy,d.sidearm?-14:-7,id);
          for(const [,y,z] of face.pts)close(Math.hypot(y-cy,z-cz),r,id);
          glass++;
        });
      }
      mounts++;
    }
  }
}
assert.equal(mounts,322);
assert.equal(held,136);
assert.equal(glass,134);

const ashKit=['mod-fern','fit-vantage-variable','mod-bark','fit-reed-adjustable','mod-reed'];
for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
  for(const id of [rifle,'smg-dart','smg-tug','rifle-breakwater','rifle-pike']){
    const model=(mods,shape)=>fieldModel(appearance(id,mods,shape),false,floor,studio);
    const bare=model([],'out');
    if(id===rifle){
      assert.deepEqual(bounds(bare),[[0,studio?587.27:586],[-46,24],[-24,26]]);
      assert(bare.some(f=>f.stamp));
    }
    const deck=id===rifle?ashKit:['mod-fern','mod-reed','mod-bark'].filter(k=>fitsPart(ITEMS[id],ITEMS[k]));
    for(const shape of ['standard','extended','reserve','out']){
      const loaded=model([],shape),mag=loaded.filter(f=>f.mag);
      assert.deepEqual(loaded.filter(f=>!f.mag),bare);
      if(shape==='out')assert(!mag.length);
      else assert(mag.length);
      if(shape==='reserve'&&id!==rifle)assert.deepEqual(bounds(mag),size[ITEMS[id].reserveId]);
      const mounted=model(deck,shape);
      assert.deepEqual(mounted.filter(f=>f.mag),mag);
      assert.deepEqual(mounted.filter(f=>!f.mag),model(deck,'out'));
      for(const key of deck)assert(mounted.some(f=>f.part===key),key);
      states++;
    }
  }
}
assert.equal(states,80);
console.log('Ash 12 pickups and shadows,',mounts,'mounts,',glass,'front lens axes,',held,'held, dropped and stowed sets,',states,'reload and rifle states passed');
