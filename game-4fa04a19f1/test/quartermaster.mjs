import assert from 'node:assert/strict';
import { glyph, matchesGun, findText, partChanges } from '../client/ui/kitGuide.js';
import { itemDef, itemsWhere, makeItem, fitsPart, fitsMag } from '../shared/items/registry.js';
import { weapon, modEffects } from '../shared/items/weapons.js';
import { AMMO } from '../shared/items/ammo.js';
import { fieldModel, partModel } from '../client/ui/fieldModels.js';
import { raster, modelKey } from '../client/ui/armory.js';

const catalogue=itemsWhere(()=>true);
const images=new Set();
for(const d of catalogue){
  const it=makeItem(d.id);
  assert.ok(findText(it).includes(d.name.toLowerCase()),d.id);
  if(d.type!=='weapon' && d.type!=='mod')continue;
  const faces=d.type==='weapon'?fieldModel(it,false,false,true):partModel(d.id,true);
  const pixels=raster(faces,160,90,.21,.32,true);
  assert.ok(pixels.some(v=>v),d.id);
  const id=Buffer.from(pixels).toString('base64');
  assert.ok(!images.has(id),d.id);
  images.add(id);
  if(d.type==='mod')assert.ok(!glyph(d.slot).includes('undefined'));
}
const guns=catalogue.filter(d=>d.type==='weapon');
for(const gun of guns){
  for(const d of catalogue){
    const valid=d.type==='ammo'?AMMO[d.id].calibre===weapon(gun.id).calibre:
      d.type==='mod'?fitsPart(gun,d):d.type==='magazine' && fitsMag(gun,d);
    assert.equal(matchesGun(gun,d),valid,gun.id+'/'+d.id);
  }
}
const base=makeItem('carbine-line');
const trial={...base,mods:{optic:makeItem('mod-alpine')}};
const delta=partChanges(modEffects(base,itemDef),modEffects(trial,itemDef));
assert.ok(delta.some(c=>c.label==='Move spread' && !c.better));
assert.ok(delta.some(c=>c.label==='Aim spread' && c.better));
assert.ok(delta.some(c=>c.label==='Zoom' && c.better));
assert.deepEqual(partChanges(modEffects(base,itemDef),modEffects(base,itemDef)),[]);
assert.notEqual(modelKey(base),modelKey(trial));
assert.ok(findText(trial).includes('alpine glass'));
assert.ok(!findText(base).includes('alpine glass'));
console.log(catalogue.length,'searchable items,',images.size,'unique model renders,',guns.length*catalogue.length,'fit checks passed.');
