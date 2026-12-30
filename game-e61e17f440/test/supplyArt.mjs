import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {supply} from '../shared/items/lineSupply.js';
import {ITEMS} from '../shared/items/registry.js';
import {supplyModel} from '../client/render/supplyModels.js';
import {fieldModel} from '../client/ui/fieldModels.js';
import {hardware} from '../client/render/drops.js';
import {artwork} from '../client/ui/lootArt.js';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const seen=new Set();
for(const entry of supply){
 const d=ITEMS[entry.id],m=supplyModel(d.id),key=hash(m);
 assert(!artwork.has(d.id),d.id);
 assert(m.length&&m.every(f=>f.pts.flat().every(Number.isFinite)&&Number.isInteger(f.color)),d.id);
 assert(!seen.has(key),d.id);seen.add(key);
 const geo=hardware(d);
 assert(geo.attributes.position.array.every(Number.isFinite),d.id);
 geo.dispose();
 if(d.type==='mod'){
   const faces=fieldModel({id:'carbine-line',mods:{[d.slot]:{id:d.id}}});
   assert.equal(faces.filter(f=>f.part===d.id).length,m.length,d.id);
   assert.equal(hash(supplyModel(d.id)),key,d.id+' mutated by mounting');
 }
}
assert.equal(seen.size,312);
console.log(seen.size+' distinct supply models, floor meshes and fitted parts passed');
import {shape} from '../client/render/people.js';
import {visibleWear,wearSlots} from '../shared/items/lineSupply.js';
const rendered=new Set();
for(let i=0;i<7;i++){
 const e=Object.fromEntries(wearSlots.map(slot=>{
   const w=supply.filter(d=>d.type==='wearable'&&d.slot===slot);return [slot,w[i%w.length]];
 }));
 const parts=visibleWear(e);parts.forEach(id=>rendered.add(id));
 const {arrays}=shape([1,'player','carbine-line','helm-brakeman',null,null,null,1,[],0,null,null,parts],true);
 for(const v of Object.values(arrays))if(ArrayBuffer.isView(v))assert(v.every(Number.isFinite));
}
assert.equal(rendered.size,25);
