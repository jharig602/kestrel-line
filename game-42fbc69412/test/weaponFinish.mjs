import assert from 'node:assert/strict';
import { itemsWhere, makeItem, fitsPart, magShape } from '../shared/items/registry.js';
import { appearance } from '../client/render/weaponMesh.js';
import { fieldModel, partModel, magazineModel } from '../client/ui/fieldModels.js';
import { modelKey, raster } from '../client/ui/armory.js';
import { hardware } from '../client/render/drops.js';
import { shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { mechanism } from '../client/ejection.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeInventory } from '../shared/items/inventory.js';
import { S2C } from '../shared/net/protocol.js';

const opens=id=>['cylinder','hinge','lever'].includes(mechanism(WEAPONS[id]));
const all=type=>itemsWhere(d=>d.type===type);
const parts=all('mod'),guns=all('weapon'),mags=all('magazine');
function checkMesh(mesh,label){
  for(const key of ['normal','position','color']){
    const attr=mesh.getAttribute(key);
    assert.equal(attr.count,mesh.getAttribute('position').count,label);
    assert(attr.array.every(Number.isFinite),label);
  }
  mesh.computeBoundingBox();
  assert(mesh.boundingBox.min.y>=0,label);
  mesh.dispose();
}
function checkSkin(it,withMag){
  const look=kitLook({inv:{equip:{primary:it}}});
  const {tip,arrays:a}=shape(look,true);
  assert(tip>0&&Number.isFinite(tip),it.id);
  assert(a.position.every(Number.isFinite)&&a.normal.every(Number.isFinite));
  assert.equal(a.skinIndex.length*3,a.position.length*4);
  assert.equal(a.skinIndex.includes(14),withMag,it.id);
  if(withMag&&it.id.startsWith('pistol-')){
    const heights=[];
    for(let i=0;i<a.skinIndex.length;i+=4)if(a.skinIndex[i]===14)heights.push(a.position[i/4*3+1]);
    assert(Math.max(...heights)-Math.min(...heights)>.095,it.id+' incomplete reload mesh');
  }
  assert(a.index.every(i=>i*3<a.position.length),it.id);
}
for(const p of parts){
  const faces=partModel(p.id,true);
  assert(faces.some(f=>f.edge||f.round),p.id);
  checkMesh(hardware(p),p.id);
}
for(const d of mags){
  assert(magazineModel(d).every(f=>f.mag),d.id);
  const item=makeItem(d.gunId);
  item.magazine=makeItem(d.id);
  assert.equal(appearance(item.id,[],magShape(item)).magazine.id,d.id);
  checkMesh(hardware(d),d.id);
}
let combos=0;
for(const d of guns){
  const it=makeItem(d.id),used=new Set();
  for(const p of parts)if(fitsPart(d,p)){
    const item=appearance(d.id,[p.id]);
    const faces=fieldModel(item,false,true);
    assert(faces.some(f=>f.part===p.id),d.id+'/'+p.id);
    assert.equal(item.mods[p.slot].id,p.id);
    if(!used.has(p.slot)){it.mods[p.slot]=makeItem(p.id);used.add(p.slot);}
    combos++;
  }
  const ids=Object.values(it.mods).filter(Boolean).map(p=>p.id);
  if(d.magId)it.magazine=makeItem(d.reserveId);
  const visible=appearance(it.id,ids,magShape(it));
  assert.equal(modelKey(visible),modelKey(it));
  assert(fieldModel(it).some(f=>f.stamp),it.id);
  const art=fieldModel(it,false,false,true);
  for(const yaw of [.45,Math.PI,-Math.PI/2]){
    const pixels=raster(art,144,94,yaw,.24,true);
    assert(pixels.some(v=>v),it.id);
  }
  // Revolvers and doubles have no magazine: that bone carries what swings or hinges open, or the lever.
  checkSkin(it,!!d.magId||opens(d.id));
  checkMesh(hardware(d,ids,magShape(it)),d.id);
  if(d.magId){
    it.magazine=null;
    assert.equal(magShape(it),'out');
    assert(!fieldModel(it).some(f=>f.mag));
    checkSkin(it,false);
  }
}

// Exercise the real visibility-filtered drop message. Only the part IDs
// and the visible magazine silhouette may leave the authoritative inventory.
const raid=createRaid('checkpoint',731,{populate:false}),seen=[];
const conn={id:1,send(m){if(m.t===S2C.GROUND)seen.push(...m.add);}};
const player=joinRaid(raid,conn,'Observer',{inv:makeInventory()});
const {x,y,z}=player.actor,gun=makeItem('carbine-line');
gun.mods={optic:makeItem('mod-scope'),laser:null};
gun.magazine=makeItem('reserve-carbine-line');
raid.ground.set('bench',{id:'bench',x,y,z,item:gun});
for(let k=0;k<10;k++)tickRaid(raid);
const drop=seen.find(d=>d.id==='bench');
assert.deepEqual(drop,{id:'bench',x,y,z,item:gun.id,n:gun.n,parts:['mod-scope'],magShape:'drum'});
console.log(guns.length,'guns',parts.length,'attachments',mags.length,'magazines',combos,'fits, equipped meshes and drop message passed');
