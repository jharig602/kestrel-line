import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,finishes,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { weaponLengths,fittedArmLayout,BONE_COUNT } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';
import { supplyModel } from '../client/render/supplyModels.js';

const round=x=>+x.toFixed(5);
const bounds=faces=>[0,1,2].map(k=>{
  const v=faces.flatMap(f=>f.pts.map(p=>p[k]));
  return [Math.min(...v),Math.max(...v)].map(round);
});
const geometry=(geo,drop)=>{
  geo.computeBoundingBox();
  assert(geo.index.count>0);
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
  if(drop)assert(geo.boundingBox.min.y>=0);
  const size=geo.boundingBox.getSize(new T.Vector3());
  assert(size.x>0&&size.y>0&&size.z>0);
  geo.dispose();
  return size;
};
const approx=(a,b,id)=>assert(Math.abs(a-b)<1e-6,id+' '+a+' vs '+b);
const fittings={
  'fit-busker-ring':[[-6.5,24.5],[-4.5,32.36],[-14,14]],
  'fit-porthole-flood':[[-9,39.2],[-11.45,11.45],[-11.45,13.5]],
  'fit-pivot-grip':[[-3.81743,30],[-48.80357,5.5],[-11.5,14.5]],
  'fit-barge-lamp':[[-9,33.2],[-10.45,10.45],[-10.45,12.5]],
  'fit-fuchsia-line':[[-9,24.5],[-6.45,10],[-8.5,8.5]],
  'fit-skiff-palm-rest':[[0,45.34164],[-32.42549,5.5],[-12,14.5]],
  'fit-pinpoint-glass':[[-20.5,38.5],[-4.5,30.14],[-11.5,13.5]]
};
const sets=[
  ['fit-busker-ring','fit-porthole-flood','fit-pivot-grip','fit-fuchsia-line'],
  ['fit-pinpoint-glass','fit-skiff-palm-rest','fit-barge-lamp']
];
const lenses={
  'fit-busker-ring':11.06,'fit-porthole-flood':8.69,
  'fit-barge-lamp':7.9,'fit-fuchsia-line':4.74,'fit-pinpoint-glass':8.69
};
const originals=new Map();
for(const [key,expected] of Object.entries(fittings)){
  const loose=partModel(key,true);
  assert.deepEqual(bounds(loose),expected,key);
  assert.strictEqual(loose,supplyModel(key));
  assert.strictEqual(loose,partModel(key,false));
  if(key==='fit-busker-ring'){
    for(const f of loose)for(const [x,y,z] of f.pts){
      if(x>=2.1&&x<=15.41)assert(Math.hypot(y-18,z)>=10.67-1e-6,'control inside rear glass');
    }
  }
  originals.set(key,structuredClone(loose));
  geometry(hardware(ITEMS[key]),true);
}
assert.equal(new Set([...originals.values()].map(f=>JSON.stringify(f.map(g=>g.pts)))).size,7);
let count=0,stowed=0;
for(const gun of itemsWhere(d=>d.type==='weapon')){
  const {id,sidearm}=gun;
  for(const keys of sets){
    const mods=keys.filter(k=>fitsPart(gun,ITEMS[k]));
    const mesh=fieldModel(appearance(id,mods),false,true);
    for(const key of mods){
      const mounted=mesh.filter(f=>f.part===key),optical=ITEMS[key].slot==='optic';
      const scale=sidearm?(optical?.68:.77):1;
      assert.equal(mounted.length,originals.get(key).length);
      const glass=mounted.filter(f=>f.lens);
      assert.equal(glass.length,optical?2:lenses[key]?1:0,key);
      if(glass.length){
        const z=optical?0:(sidearm?23:26)*(ITEMS[key].slot==='light'?-1:1);
        approx(glass.at(-1).lens[2],lenses[key]*scale,key);
        for(const f of glass){
          approx(f.lens[1],z,key);
          for(const p of f.pts)approx(Math.hypot(p[1]-f.lens[0],p[2]-f.lens[1]),f.lens[2],key);
        }
      }
      count++;
    }
    const size=geometry(stowedGeometry({id,slot:sidearm?'sidearm':'secondary',mods,magazine:gun.magId}));
    assert(size.x<weaponLengths[id]+.25&&size.y<.25&&size.z<.46,id);
    stowed++;
  }
}
assert.equal(count,388);assert.equal(stowed,120);
for(const [key,known] of originals)assert.deepEqual(partModel(key),known,'changed cached '+key);

const extended='long-carbine-larch',mag=magazineModel(ITEMS[extended]);
assert.deepEqual(bounds(mag),[[236,275],[-88,-14],[-10.8,10.8]]);
assert(mag.every(f=>f.mag));geometry(hardware(ITEMS[extended]),true);
assert.equal(ITEMS['carbine-larch'].extendedId,extended);
assert.equal(ITEMS[extended].capacity,23);
const guns=[
  ['shotgun-patrol',.98,181,7,17,370.426530612,-33],
  ['carbine-basin',.943,152,28,20,337.238557794,-25],
  ['carbine-slate',.77,152,25,20,327.646753247,-23],
  ['rifle-pike',1.09,181,8,21,377.339082568,-25],
  ['carbine-larch',weaponLengths['carbine-larch'],181,15]
];
let states=0;
for(const [id,length,grip,capacity,crown,centre,seat] of guns){
  const def=ITEMS[id],span=finishes[id][0],layout=fittedArmLayout(id);
  assert.equal(length,weaponLengths[id]);assert.equal(WEAPONS[id].magSize,capacity);
  approx(.33,layout[0][2][0],id);
  if(crown){
    approx(centre,(layout[1][2][0]-.33)*span/length+grip,id);
    geometry(hardware(def),true);
  }
  for(const studio of [false,true])for(const floor of [false,true]){
    const model=state=>fieldModel(appearance(id,[],state),false,floor,studio);
    const body=model('out');
    if(crown){
      const z=id==='rifle-pike'?24:studio?17:floor?16:16.55;
      assert.deepEqual(bounds(body),[[0,round(span+(studio?2.27:1))],[-75,crown],[-z,z]],id);
      assert(body.some(f=>f.stamp?.letters.some(Boolean)));
      const contact=body.filter(f=>f.pts.some(p=>p[0]<=centre)&&f.pts.some(p=>p[0]>=centre));
      assert.equal(bounds(contact)[1][0],seat,id);
    }
    for(const state of def.magId?['standard','extended','reserve']:['standard']){
      const faces=model(state);
      assert.deepEqual(faces.filter(f=>!f.mag),body,id+' '+state);
      if(id==='carbine-larch'&&state==='extended'){
        const moving=faces.filter(f=>f.mag);
        assert.deepEqual(bounds(moving),bounds(mag));
        if(studio)assert.deepEqual(moving,mag);
      }
    }
  }
  const mods=['mod-hollow',...sets[0]];
  for(const state of def.magId?['standard','out','extended','reserve']:['out']){
    const look=appearance(id,mods,state),faces=fieldModel(look,false,true);
    const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const tip=heldWeapon(actor,id,mods,state,0,0,length);
    approx(tip,.33+(span-2+86.21-grip)*length/span,id);
    assert(actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
    assert.equal(actor.bones.includes(14),state!=='out');
    assert.equal(actor.bones.filter(b=>b===14).length,faces.filter(f=>f.mag).reduce((s,f)=>s+f.pts.length,0));
    geometry(stowedGeometry({id,slot:'secondary',mods,magazine:look.magazine?.id??null}));
    states++;
  }
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,layout),material=new T.MeshStandardMaterial();
  const p={look:[1,'pmc',id],tools:[],age:0,prone:0,crouch:0};
  for(const t of [0,.27,.42,.77,1]){
    bones[3].position.set(0,.2,0);bones[3].rotation.set(0,0,0);
    pose(p,{kind:def.magId?'reload':'shell',t},material);
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    const draw=bones[14].position.length();
    if(def.magId&&t===.42)assert(draw>.1);
    if(!def.magId||t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
assert.equal(states,17);
console.log('Busker, 12 pickups, 388 mounted combinations, 120 stowed sets and 17 weapon states passed');
