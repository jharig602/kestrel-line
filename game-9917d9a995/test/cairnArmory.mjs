import assert from 'node:assert/strict';
import {ITEMS,itemsWhere,fitsPart} from '../shared/items/registry.js';
import {fieldModel,partModel,magazineModel} from '../client/ui/fieldModels.js';
import {appearance,heldWeapon} from '../client/render/weaponMesh.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {stowedGeometry} from '../client/render/studio.js';
import {weaponLengths} from '../client/render/people.js';
import {THREE} from '../client/render/surface.js';

const railway='fit-railway-adjustable',dawn='mod-dawn',spot='mod-spot',veil='mod-veil';
const flood='mod-flood',grip='mod-grip',cairn='shotgun-cairn';
const handgun=[[3,48],[-128,-22],[-12.5,12.5]];
const limits={
  [railway]:[[-1,133],[-46.56695,12],[-13,15.5]],
  [dawn]:[[-26.3,35.73],[-16,16],[-16,16]],
  [spot]:[[-1.3,52.73],[-15,15],[-15,15]],
  'reserve-carbine-slate':[[185,271],[-104.61,-14],[-29.6,29.6]],
  'reserve-pistol-adler':handgun,
  [veil]:[[-.12,45.21],[-12,12],[-12,12]],
  'reserve-carbine-larch':[[220.76,293.24],[-87.48,-14],[-29.6,29.6]],
  'reserve-pistol-gilt':handgun,
  'reserve-pistol-union':handgun,
  [flood]:[[-1.3,38.73],[-17,17],[-17,17]],
  [cairn]:[[0,407.27],[-75,17],[-17,17]],
  [grip]:[[0,34],[-57,2],[-13.4,13.4]]
};
const radii={[dawn]:11.42,[spot]:10.76,[flood]:13.17};
const guns=itemsWhere(d=>d.type==='weapon');
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b);
function extents(faces){
  return [0,1,2].map(k=>{
    const axis=faces.flatMap(f=>f.pts.map(p=>p[k]));
    return [Math.min(...axis),Math.max(...axis)].map(v=>+v.toFixed(5));
  });
}
function geometry(g){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  g.computeBoundingBox();
  const v=g.boundingBox.getSize(new THREE.Vector3());
  assert(v.x>0&&v.y>0&&v.z>0&&g.index.count>0);
  g.dispose();return v;
}
function lens(faces,id,y,z,scale=1){
  const glass=faces.filter(f=>f.lens);
  assert.equal(glass.length,1,id);
  const [{lens:[cy,cz,r],pts,material}]=glass;
  assert.equal(material,'glass');
  near(cy,y);near(cz,z);near(r,radii[id]*scale);
  for(const [,u,v] of pts)near(Math.hypot(u-cy,v-cz),r);
  for(const f of faces)for(const [x,u,v] of f.pts)
    if(x>pts[0][0]+1e-6)assert(Math.hypot(u-cy,v-cz)>=r-1e-6,id+' aperture');
}
function rig(d,mods,state,faces){
  const actor={p:[],n:[],c:[],uv:[],i:[],bones:[],hang([bone]){this.bones.push(bone)}};
  const length=weaponLengths[d.id];
  const end=heldWeapon(actor,d.id,mods,state,0,0,length);
  assert(actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
  assert(actor.i.every(x=>x>=0&&x<actor.bones.length));
  assert.equal(actor.p.length,actor.bones.length*3);
  const mag=faces.filter(f=>f.mag);
  assert.equal(actor.bones.filter(b=>b===14).length,mag.reduce((t,f)=>t+f.pts.length,0));
  assert.equal(actor.bones.length,faces.reduce((t,f)=>t+f.pts.length,0));
  assert(actor.bones.every(b=>b===3||b===14));
  assert(end>0);
  if(d.id===cairn)near(end,.33+((mods.includes(veil)?448.21:405)-181)*length/405);
  const drop=hardware(d,mods,state);geometry(drop);
  assert(drop.boundingBox.min.y>=0,d.id);
  const item=appearance(d.id,mods,state);
  const stowed=geometry(stowedGeometry({id:d.id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:item.magazine?.id}));
  assert(stowed.x<length+.28&&stowed.y<.25&&stowed.z<.51,d.id);
}
const seen=new Set(),reach=new Set(),stock=structuredClone(partModel(railway,true));
let mounts=0,axes=0,states=0,total=0;
for(const [id,bounds] of Object.entries(limits)){
  const d=ITEMS[id];
  const faces=d.gunId?magazineModel(d):id===cairn?fieldModel(appearance(id),false,false,true):partModel(id,true);
  assert.deepEqual(extents(faces),bounds,id);
  assert(faces.length>100&&faces.length<2400,id);
  seen.add(JSON.stringify(faces.map(f=>f.pts)));
  if(radii[id])lens(faces,id,0,0);
  const loose=hardware(d);geometry(loose);total+=loose.attributes.position.count;
  assert(loose.boundingBox.min.y>=0);
  const pickup=droppedItem(d,null,.27);
  assert(pickup.castShadow&&pickup.receiveShadow);
  pickup.material.dispose();releaseDrops();
  if(!d.gunId)continue;
  const host=ITEMS[d.gunId];
  assert.equal(host.reserveId,id);
  assert.deepEqual(appearance(host.id,[],'drum'),appearance(host.id,[],'reserve'));
  for(const floor of [false,true])for(const studio of [false,true]){
    const model=state=>fieldModel(appearance(host.id,[],state),false,floor,studio);
    const seated=model('reserve'),mag=seated.filter(f=>f.mag);
    const loose=fieldModel({id:host.id,magazine:{id},looseMagazine:true},false,floor,studio);
    assert.deepEqual(mag,loose,id);
    assert.deepEqual(extents(mag),bounds,id);
    if(studio&&floor)assert.deepEqual(mag,faces);
    const out=model('out');
    assert.deepEqual(seated.filter(f=>!f.mag),out,id);
    for(const state of ['standard','extended']){
      const loaded=model(state);
      assert.deepEqual(loaded.filter(f=>!f.mag),out);
      assert.notDeepEqual(loaded.filter(f=>f.mag),mag);
    }
    states++;
  }
}
assert.equal(seen.size,12);assert.equal(states,20);assert(total<62000);
for(const d of guns){
  for(const group of [[dawn,railway,grip,veil],[spot],[flood]]){
    const mods=group.filter(k=>fitsPart(d,ITEMS[k]));
    const state=d.reserveId?'reserve':'standard';
    const field=fieldModel(appearance(d.id,mods,state),false,true);
    rig(d,mods,state,field);
    for(const key of mods){
      const part=field.filter(f=>f.part===key);
      assert(part.length>70&&part.every(f=>!f.mag),d.id+' '+key);
      if(key===railway)reach.add(extents(part)[0][1]);
      if(radii[key]){
        lens(part,key,d.sidearm?-14:-7,d.sidearm?-23:-26,d.sidearm?.77:1);
        axes++;
      }
      mounts++;
    }
  }
}
assert.deepEqual([...reach].sort((a,b)=>a-b),[80,134,163]);
assert.deepEqual(partModel(railway,true),stock);
assert.equal(mounts,468);assert.equal(axes,252);
for(const floor of [false,true])for(const studio of [false,true]){
  const body=fieldModel(appearance(cairn),false,floor,studio);
  const half=studio?17:floor?16:16.55;
  assert.deepEqual(extents(body),[[0,studio?407.27:406],[-75,17],[-half,half]]);
  assert(body.some(f=>f.stamp)&&!body.some(f=>f.mag));
  const mods=[railway,spot,grip,veil,'fit-twin-gate-scope','mod-laser'];
  const loaded=fieldModel(appearance(cairn,mods),false,floor,studio);
  for(const mod of mods)assert(loaded.some(f=>f.part===mod),mod);
  assert(extents(loaded.filter(f=>!f.part))[0][0]>140);
}
console.log('Cairn 12 pickups, '+total+' loose vertices, '+mounts+' mounts in '+guns.length*3+
  ' held, dropped and stowed combinations, '+axes+' apertures and '+states+' matched reserve states passed');
