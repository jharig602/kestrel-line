import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gearSheets,gearTiles,borrowed} from '../client/ui/gearIcons.js';
import {ITEMS} from '../shared/items/registry.js';
import {SMART_GLASSES} from '../shared/items/smartGlasses.js';
import {supplyModel} from '../client/render/supplyModels.js';
import {equipmentIds} from '../client/render/equipment.js';

// Stable identity and exact coverage, including the original borrowed art.
const extras=['rig-quay','helm-patrol','bag-courier','med-cadet','med-dawn'];
const expected=Object.values(ITEMS).filter(d=>equipmentIds.includes(d.id)||extras.includes(d.id)||d.type==='drone'||
  (d.lineSupply&&['mod','wearable','utility','med','grenade','case'].includes(d.type)));
assert.equal(expected.length,171);
// New smart eyewear has dedicated procedural models, including inventory thumbnails.
const modeled=new Set(SMART_GLASSES.map(d=>d.id));
for(const id of modeled)assert(supplyModel(id).length>0,id);
assert.deepEqual(new Set(gearTiles.keys()),new Set(expected.filter(d=>!modeled.has(d.id)).map(d=>d.id)));
const used=new Set();
for(const [file,[width,height]] of gearSheets){
  const buf=readFileSync(new URL('../client/art/'+file+'.webp',import.meta.url));
  assert.equal(buf.toString('ascii',8,16),'WEBPVP8X');
  assert(buf[20]&16,file+' transparency');
  assert.equal(buf.readUIntLE(24,3)+1,width);
  assert.equal(buf.readUIntLE(27,3)+1,height);
}
for(const [id,{file,x,y,w,h}] of gearTiles){
  if(borrowed[id])continue;
  const [width,height]=gearSheets.get(file);
  assert(x%144===0&&y%144===0&&x>=0&&y>=0&&x+144<=width&&y+144<=height,id);
  assert(w>8&&h>8&&w<=140&&h<=140,id);
  assert(!used.has([file,x,y].join('/')),id);
  used.add([file,x,y].join('/'));
}
assert.equal(gearSheets.size,8);
console.log(used.size+' unique equipment icons, eight transparent sheets and exact category coverage passed');
