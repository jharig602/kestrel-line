import {hasEquipment} from '../client/render/equipment.js';
import assert from 'node:assert/strict';
import {appearanceOrder} from '../tools/appearanceOrder.mjs';
import {wornRebuilds} from '../tools/wornRebuilds.mjs';
import {ITEMS} from '../shared/items/registry.js';
import {BOSSES} from '../shared/data/threat.js';
import {CLOTHES} from '../shared/data/clothing.js';

const queue=[[]],items={};
for(const {id,type,lineSupply} of Object.values(ITEMS)){
  // Keep original Work IDs when a fitted model replaces a legacy pickup.
  const source=lineSupply||hasEquipment(id)||['weapon','drone','mod','magazine'].includes(type)?'weaponmesh':'drops';
  queue.push([0,'pickup/'+id+'/'+source,'Pickup']);
  items[id]={worn:0,installed:0,ground:9,box:1,pack:5};
}
items['carbine-line'].worn=2;
items['mag-carbine-line'].installed=3;
const sample={rounds:2,maps:['one','two'],actors:{scav:4},items};
const [, ...rows]=appearanceOrder(queue,sample);
const index=new Map(rows.map(row=>[row[0],row]));
assert.equal(index.size,rows.length);
assert.equal(rows.filter(r=>r[6]==='Rebuilt and inspected').length,wornRebuilds.size);
assert.equal(index.get('equipped/carbine-line')[3],'0.500000');
assert.equal(index.get('equipped/mag-carbine-line')[3],'0.750000');
assert.equal(index.get('actor/scav')[3],'1.000000');
assert.equal(index.get('actor/contractor')[1],'Viper');
assert.equal(index.get('actor/scav')[1],'Roughneck');
for(const cut of ['parka','puffer','anorak','jumper','overalls','long'])
  assert.equal(index.get('actor/scav/cut/'+cut)[1],'Roughneck '+cut);
for(const boss of Object.keys(BOSSES))assert.equal(index.get('actor/boss/'+boss)[3],'0.000000');
for(const {id} of CLOTHES)assert.equal(index.get('player/default/'+id)[3],'');
assert.throws(()=>appearanceOrder(queue,{...sample,actors:{unknown:1}}),/New actor/);
assert.throws(()=>appearanceOrder(queue.filter(x=>x[1]!=='pickup/carbine-line/weaponmesh'),sample),/Missing original/);
console.log(rows.length,'appearance records with',wornRebuilds.size,'matched reviews. Missing actors and pickup links detected.');
