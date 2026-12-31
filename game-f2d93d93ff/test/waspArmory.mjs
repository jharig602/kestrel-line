import assert from 'node:assert/strict';
import {ITEMS,itemsWhere,fitsPart} from '../shared/items/registry.js';
import {fieldModel,partModel,magazineModel} from '../client/ui/fieldModels.js';
import {appearance,heldWeapon} from '../client/render/weaponMesh.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {stowedGeometry} from '../client/render/studio.js';
import {weaponLengths} from '../client/render/people.js';
import {THREE as T} from '../client/render/surface.js';

const size={
  'reserve-pistol-zarya':[[3,48],[-128,-22],[-12.5,12.5]],
  'mag-smg-wasp':[[146,176],[-84,-14],[-10.8,10.8]],
  'mod-wedge':[[0,52],[-34,2],[-13.4,13.4]],
  'reserve-rifle-anvil':[[187,265],[-130,-9],[-28.5,28.5]],
  'smg-wasp':[[0,283.27],[-84,31.8],[-17,17]],
  'fit-sulfur-laser':[[-9,39.2],[-8.25,10],[-8.5,10.3]],
  'mod-cheek':[[-2,167],[-47,21],[-16.5,16.5]],
  'reserve-pistol-crane':[[3,48],[-128,-22],[-12.5,12.5]],
  'reserve-smg-shrew':[[115.5,201.5],[-103.39,-14],[-29.6,29.6]],
  'reserve-carbine-talus':[[197,283],[-106.44,-14],[-29.6,29.6]],
  'reserve-rifle-spire':[[207,246],[-107,-14],[-10.8,10.8]],
  'reserve-carbine-summit':[[197,283],[-113.76,-14],[-29.6,29.6]],
};
const axes={'fit-sulfur-laser':[[0,0,4.48]]};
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
    const item=appearance(d.gunId,[],id.startsWith('reserve-')?'reserve':'standard');
    assert.equal(item.magazine.id,id);
    const seated=fieldModel(item,false,true,true).filter(f=>f.mag);
    // Anvil hides just the top lips inside the attached field box.
    if(d.gunId==='rifle-anvil'){
      assert.deepEqual(f.slice(-seated.length),seated);
      assert(f.length>seated.length);
      assert(f.slice(0,-seated.length).every(q=>q.pts.every(p=>p[1]>=-15.1)));
    }else assert.deepEqual(seated,f,id);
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
const slots=[['fit-sulfur-laser','mod-wedge','mod-cheek']];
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

const targets=itemsWhere(d=>d.type==='weapon');
assert.equal(mounts,targets.reduce((n,d)=>n+slots[0].filter(k=>fitsPart(d,ITEMS[k])).length,0));
assert.equal(held,targets.filter(d=>slots[0].some(k=>fitsPart(d,ITEMS[k]))).length);
assert.equal(glass,targets.filter(d=>fitsPart(d,ITEMS['fit-sulfur-laser'])).length);
assert(glass>=50&&mounts>=100);
const hosts=Object.keys(size).map(id=>ITEMS[id].gunId).filter(Boolean);
assert.equal(hosts.length,8);
for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
  for(const id of hosts){
    const model=(mods,shape)=>fieldModel(appearance(id,mods,shape),false,floor,studio);
    const bare=model([],'out');
    if(id==='smg-wasp'){
      assert.deepEqual(bounds(bare),[[0,studio?283.27:281],[-72.35,31.8],[-17,17]]);
      assert(bare.some(f=>f.stamp));
    }
    const deck=[...slots[0],'mod-reflex','mod-reed'].filter(k=>fitsPart(ITEMS[id],ITEMS[k]));
    for(const shape of ['standard','extended','reserve','out']){
      const loaded=model([],shape),mag=loaded.filter(f=>f.mag);
      assert.deepEqual(loaded.filter(f=>!f.mag),bare);
      if(shape==='out')assert(!mag.length);
      else assert(mag.length);
      const equipped=appearance(id,[],shape).magazine?.id;
      if(equipped&&size[equipped]){
        const extent=bounds(mag);
        if(id==='rifle-anvil')assert.deepEqual(extent,[[187,265],[-130,-12],[-28.5,28.5]]);
        else assert.deepEqual(extent,size[equipped],id);
      }
      const mounted=model(deck,shape);
      assert.deepEqual(mounted.filter(f=>f.mag),mag);
      assert.deepEqual(mounted.filter(f=>!f.mag),model(deck,'out'));
      for(const key of deck)assert(mounted.some(f=>f.part===key),key);
      states++;
    }
  }
}
assert.equal(states,128);
console.log('Wasp 12 pickups and shadows,',mounts,'mounts,',glass,'lens placements,',held,'held, dropped and stowed sets,',states,'reload states passed');
