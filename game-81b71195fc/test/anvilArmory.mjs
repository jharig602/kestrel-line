import assert from 'node:assert/strict';
import {ITEMS,itemsWhere,fitsPart} from '../shared/items/registry.js';
import {fieldModel,partModel} from '../client/ui/fieldModels.js';
import {appearance,heldWeapon} from '../client/render/weaponMesh.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {stowedGeometry} from '../client/render/studio.js';
import {weaponLengths} from '../client/render/people.js';
import {THREE as T} from '../client/render/surface.js';
import {supplyModel} from '../client/render/supplyModels.js';

const anvil='rifle-anvil',spire='rifle-spire',lamp='fit-narrow-cut-light';
const reed='fit-reed-adjustable',willow='mod-willow',twin='fit-twin-gate-scope';
const offset='fit-sidetrack-canted-sight',variable='fit-vantage-variable';
const halo='mod-halo',hush='mod-hush',baffle='mod-baffle',wye='fit-wye-compensator';
const size={
  [anvil]:[[0,538.27],[-103,43],[-28.5,28.5]],
  [twin]:[[-26.9,52.3],[-4.5,48.5],[-15,15]],
  [baffle]:[[-.12,51.21],[-15,15],[-15,15]],
  [offset]:[[-17.5,35.5],[-4.5,35.14],[-11.5,27.3]],
  [lamp]:[[-9,51.2],[-13.45,13.45],[-13.45,15.5]],
  [variable]:[[-31.1,60.1],[-4.5,48],[-16,16]],
  [hush]:[[-.12,57.21],[-12,12],[-12,12]],
  [spire]:[[0,522.27],[-75,20],[-17,26]],
  [halo]:[[-22,22],[-.4,42],[-19,19]],
  [willow]:[[-.12,56.21],[-12.5,12.5],[-12.5,12.5]],
  [reed]:[[-1,133],[-42.63358,11.5],[-13,15.5]],
  [wye]:[[0,45],[-13,13],[-13,13]]
};
const axes={
  [twin]:[[23.5,0,11.85],[41.5,0,5.53]],
  [offset]:[[23,16,8.69]],[lamp]:[[0,0,10.27]],
  [variable]:[[24,0,12.64]],[halo]:[[24,0,13.77]]
};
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
const shapes=new Set(),cached=new Map();
for(const [id,extent] of Object.entries(size)){
  const d=ITEMS[id],f=d.type==='mod'?partModel(id,true):fieldModel(appearance(id),false,false,true);
  assert.deepEqual(bounds(f),extent,id);
  assert(f.length>100&&f.length<3900);
  const mesh=hardware(d);dimensions(mesh);
  assert(mesh.boundingBox.min.y>=0,id);
  const pickup=droppedItem(d,null,.18);
  assert(pickup.castShadow&&pickup.receiveShadow,id);
  pickup.material.dispose();releaseDrops();
  shapes.add(JSON.stringify(f.map(a=>a.pts)));
  if(d.lineSupply){
    assert.strictEqual(f,supplyModel(id));cached.set(id,structuredClone(f));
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
const willows=[],reedLengths=new Set();
const slots=[[twin,baffle,lamp,reed],[offset,hush],[variable,wye],[halo,willow]];
for(const d of itemsWhere(g=>g.type==='weapon')){
  const id=d.id,state=d.extendedId?'extended':'standard';
  for(const group of slots){
    const mods=group.filter(k=>fitsPart(d,ITEMS[k]));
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
      assert(part.length>80&&part.every(f=>!f.mag),id+' '+k);
      if(k===willow)willows.push(id);
      if(k===reed)reedLengths.add(bounds(part)[0][1]);
      if(axes[k]){
        const scale=d.sidearm?(k===lamp?.77:.68):1;
        const lens=part.filter(f=>f.lens).slice(-axes[k].length);
        // Twin Gate has a second optical channel above the first.
        const front=k===twin?part.filter(f=>f.lens).slice(1):lens;
        assert.equal(front.length,axes[k].length);
        front.forEach((face,i)=>{
          const [cy,cz,r]=face.lens;
          close(r,axes[k][i][2]*scale,id+' '+k);
          close(cz,k===lamp?(d.sidearm?-23:-26):axes[k][i][1]*scale,id+' '+k);
          if(k===lamp)close(cy,d.sidearm?-14:-7,id);
          for(const [,y,z] of face.pts)close(Math.hypot(y-cy,z-cz),r,id);
          glass++;
        });
      }
      mounts++;
    }
  }
}
assert.deepEqual(willows.sort(),['shotgun-alder','shotgun-weir']);
assert.deepEqual([...reedLengths].sort((a,b)=>a-b),[80,134,163]);
assert.equal(mounts,624);assert.equal(held,284);assert.equal(glass,426);
for(const [id,original] of cached)assert.deepEqual(partModel(id,true),original,id+' changed cache');

for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
  for(const id of [anvil,spire]){
    const model=(mods,shape)=>fieldModel(appearance(id,mods,shape),false,floor,studio);
    const bare=model([],'out'),heavy=id===anvil;
    const wing=studio?-17:floor?-16:-16.55;
    assert.deepEqual(bounds(bare),heavy?[[0,studio?538.27:537],[-75,43],[-17.35,17.35]]:
      [[0,studio?522.27:521],[-75,20],[wing,26]]);
    assert(bare.some(f=>f.stamp));
    const deck=[reed,lamp,twin,baffle,'fit-crossbar-grip','mod-laser'];
    for(const [i,shape] of ['standard','extended','reserve','out'].entries()){
      const loaded=model([],shape),mag=loaded.filter(f=>f.mag);
      assert.deepEqual(loaded.filter(f=>!f.mag),bare);
      if(i<3)assert.deepEqual(bounds(mag),heavy?[[187,265],[[-103,-117,-130][i],-12],[-28.5,28.5]]:
        [[207,246],[[-65,-89,-107][i],-14],[-10.8,10.8]]);
      else assert(!mag.length);
      const mounted=model(deck,shape);
      assert.deepEqual(mounted.filter(f=>f.mag),mag);
      assert.deepEqual(mounted.filter(f=>!f.mag),model(deck,'out'));
      for(const key of deck)assert(mounted.some(f=>f.part===key),key);
      states++;
    }
  }
}
assert.equal(states,32);
console.log('Anvil 12 pickups and shadows,',mounts,'mounts,',glass,'front lens axes,',held,'held, dropped and stowed sets,',states,'rifle states passed');
