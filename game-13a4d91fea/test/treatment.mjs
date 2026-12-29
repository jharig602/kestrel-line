import assert from 'node:assert/strict';
import { itemsWhere, itemDef, makeItem } from '../shared/items/registry.js';
import { applyMed, treats } from '../shared/sim/medicine.js';
import { makeHealth, BLEED } from '../shared/sim/health.js';
import { conditions } from '../client/ui/injuryStatus.js';
import { treatmentKinds, treatmentText, treatmentNote } from '../client/ui/treatment.js';
import { findText } from '../client/ui/kitGuide.js';

const meds=itemsWhere(d=>d.type==='med');
assert(meds.length>=38);
for(const d of meds){
  const kinds=treatmentKinds(d);
  assert(kinds.length && treatmentText(d) && treatmentNote(d),d.id);
  assert.equal(new Set(kinds).size,kinds.length,d.id);
  for(const [kind,injury,color] of [
    ['heavy',{bleed:BLEED.HEAVY},'red'],
    ['light',{bleed:BLEED.LIGHT},'orange'],
    ['hurt',{hp:2},'blue'],
    ['fracture',{fractured:true},'purple'],
    ['lost',{hp:0,blacked:true},'black']
  ]){
    const h=makeHealth(),q=h.parts.leftFoot;
    Object.assign(q,injury);
    assert.deepEqual(conditions(q),[kind]);
    const can=!!treats(d,h,'leftFoot');
    assert.equal(kinds.includes(kind),can,d.name+' / '+kind);
    if(can){
      assert(findText({id:d.id}).split(' ').includes(color),d.id);
      const before=q.hp;
      assert.notEqual(applyMed(d,makeItem(d.id),h,'leftFoot'),null);
      if(kind==='hurt')assert(q.hp>before);
      else assert(!conditions(q).includes(kind));
    }
  }
  if(d.buff)assert.deepEqual(kinds,[d.buff]);
  if(d.revive){
    assert.deepEqual(kinds,['revive']);
    assert(findText({id:d.id}).includes('green'));
  }
}
assert.deepEqual(treatmentKinds(itemDef('med-tourniquet')),['heavy','light']);
assert.deepEqual(treatmentKinds(itemDef('aid-harbor-clamp')),['heavy']);
assert.deepEqual(treatmentKinds(itemDef('med-satchel')),['heavy','light','fracture','hurt']);
assert.deepEqual(treatmentKinds(itemDef('aid-emergency-plasma')),['hurt']);
assert.deepEqual(treatmentKinds(itemDef('l-water')),[]);
console.log(meds.length+' medical items verified against five injuries, buffs, revives and search.');
assert.match(treatmentNote(itemDef('med-kick')),/25%/);
assert.match(treatmentNote(itemDef('med-tourniquet')),/30 s/);
assert(!treatmentNote(itemDef('aid-harbor-clamp')).includes('Stabilize'));
