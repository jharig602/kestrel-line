import assert from 'node:assert/strict';
import {operatorLook} from '../client/operatorLook.js';
import {kitLook} from '../client/render/studio.js';
import {shownKind} from '../client/kinds.js';
import {shape} from '../client/render/people.js';
import {TEAM} from '../shared/sim/actor.js';
import {newWardrobe,wornLook} from '../shared/data/clothing.js';
import {visibleWear} from '../shared/items/lineSupply.js';
import {magShape} from '../shared/items/registry.js';

const item=id=>({id});
const gun={id:'carbine-line',mods:{optic:item('mod-reflex'),stock:null},magazine:item('long-carbine-line')};
const wardrobe=newWardrobe();
for(const equip of [{},{primary:gun},{secondary:gun,helmet:item('helm-signals'),body:item('rig-linesman'),backpack:item('bag-sling')},{sidearm:item('pistol-mk3')}]) {
  const held=equip.primary||equip.secondary||equip.sidearm;
  const p={inv:{equip},wardrobe},original=structuredClone(p);
  const kit=kitLook(p);
  const pmc=operatorLook(1,'pmc',p,equip,held);
  const practice=operatorLook(1,'practice',p,equip,held);
  const scav=operatorLook(1,'scav',p,equip,held);
  assert.deepEqual(kit,pmc);
  assert.deepEqual(kit,practice);
  assert.equal(shownKind(kit),'contractor');
  assert.equal(kit[7],TEAM.CONTRACTOR);
  assert.deepEqual(kit[10],wornLook(p));
  assert.equal(shownKind(scav),'scav');
  assert.equal(scav[7],TEAM.SCAVENGER);
  assert.equal(scav[10],null);
  for(const look of [pmc,scav]){
    assert.equal(look[2],held?.id??null);
    assert.deepEqual(look[8],held===gun?['mod-reflex']:[]);
    assert.equal(look[11],magShape(held));
    assert.deepEqual(look[12],visibleWear(equip));
    assert.deepEqual(look.slice(3,6),[equip.helmet?.id??null,equip.body?.id??null,equip.backpack?.id??null]);
  }
  assert.deepEqual(p,original);
}
const bare={inv:{equip:{}},wardrobe};
const contractor=shape(kitLook(bare),true);
const local=shape(operatorLook(1,'scav',bare,{},null),true);
assert.notDeepEqual(contractor.arrays.position,local.arrays.position);
assert.deepEqual(contractor,shape(operatorLook(1,'practice',bare,{},null),true));
console.log('Inspection, practice and contractor gear agree. Scavenger role, metadata and outfit remain distinct.');
