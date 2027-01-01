import assert from 'node:assert/strict';
import { inspection } from '../server/roster.js';
import { newWardrobe, DYES } from '../shared/data/clothing.js';
import { kitLook, rosterLook } from '../client/render/studio.js';
import { THREE } from '../client/render/surface.js';
import { makePerson } from '../client/render/people.js';
import { waymarks } from '../client/render/waymarks.js';
import { makeItem, ITEMS } from '../shared/items/registry.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { MAT } from '../shared/sim/materials.js';
import { SURFACES } from '../shared/world/floors.js';
import { STANCE } from '../shared/sim/actor.js';

const equip={sidearm:makeItem('revolver-wren')};
const profile={inv:{equip}};
assert.equal(kitLook(profile)[2],equip.sidearm.id);
equip.secondary=makeItem('pistol-fjord');
assert.equal(kitLook(profile)[2],equip.secondary.id);
const gun=equip.primary=makeItem('carbine-line');
gun.mods={optic:makeItem('mod-scope'),stock:null};
assert.equal(kitLook(profile)[11],null);
gun.magazine=makeItem(ITEMS[gun.id].extendedId);
assert.equal(kitLook(profile)[11],'extended');
gun.magazine=null;
assert.deepEqual(kitLook(profile)[8],['mod-scope']);
assert.equal(kitLook(profile)[11],'out');
const drum=Object.values(ITEMS).find(d=>d.drum);
equip.primary=makeItem(drum.gunId);
equip.primary.magazine=makeItem(drum.id);
assert.equal(kitLook(profile)[11],'drum');
// Compare the exact display data after the pre-raid card crosses the wire.
const wardrobe=newWardrobe();
wardrobe.dye.coat=DYES.at(-1).id;
const baseKit={body:makeItem('rig-linesman'),helmet:makeItem('helm-signals'),backpack:makeItem('bag-line')};
for(const kit of [{},{sidearm:equip.sidearm},{secondary:equip.secondary},{primary:gun},
    {primary:makeItem('carbine-line')},{primary:{...gun,magazine:makeItem(ITEMS[gun.id].extendedId)}},equip]){
  const p={xp:1,scav:{xp:1},wardrobe,inv:{equip:{...baseKit,...kit}}};
  const old=structuredClone(p);
  const card=JSON.parse(JSON.stringify(inspection(p,false,p.inv,null,{face:39})));
  const look=rosterLook(card),own=kitLook(p);
  for(const i of [2,3,4,5,8,10,11,12])assert.deepEqual(look[i],own[i]);
  assert.equal(look[9],39);
  assert(!JSON.stringify(card).includes('"uid"'));
  const scav=rosterLook(inspection(p,true,p.inv));
  assert.equal(scav[1],'scav');
  assert.equal(scav[10],null);
  const hired=inspection(null,true,p.inv,3,{face:57});
  assert.equal(hired.role,'hire');
  assert.equal(rosterLook(hired)[1],'scav');
  assert.equal(rosterLook(hired)[9],57);
  assert.deepEqual(p,old);
}
const before=structuredClone(profile);
const scene=new THREE.Scene(), mat=new THREE.MeshStandardMaterial();
for(const slot of ['primary','secondary','sidearm',null]) {
  const look=kitLook({inv:{equip:slot?{[slot]:equip[slot]}:{}}});
  const person=makePerson(scene,look,{me:true,studio:mat});
  assert.equal(person.mesh.material,mat);
  assert.ok(!person.ghost);
  for(const stance of [STANCE.STAND,STANCE.CROUCH,STANCE.PRONE]) {
    for(const vx of [0,1,5,-2]) {
      person.update({x:0,y:0,z:0,aim:0,stance,vx,vy:0},.14);
      assert.ok(person.muzzle().toArray().every(Number.isFinite));
    }
  }
  person.remove();
  person.mesh.geometry.dispose();
  assert.equal(scene.children.length,0);
}
mat.dispose();
assert.deepEqual(profile,before);

// Record every brush stroke, including the clipping path, without a browser.
function bake(map) {
  const strokes=[];
  const g=new Proxy({}, {get:(_,op)=>(...args)=>strokes.push([op,...args])});
  const f=map.floors[0];
  waymarks(g,map,16,(x,y)=>f.walls.cells[x+y*f.w],(x,y)=>SURFACES[f.surface[x+y*f.w]],MAT.OPEN);
  assert(strokes.some(([op])=>op==='fillRect'));
  assert.equal(strokes.filter(([op])=>op==='save').length,strokes.filter(([op])=>op==='restore').length);
  return strokes;
}
for (const id of mapIds()) {
  if (id === 'tram') continue; // no roads to paint on
  const map=loadMap(id);
  assert.deepEqual(bake(map),bake(map));
}
console.log('Kit slots, actor isolation, stance changes and deterministic road paint passed.');
