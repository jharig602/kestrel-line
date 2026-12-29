import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { itemsWhere,makeItem,weightOf } from '../shared/items/registry.js';
import { rotation,askPrice } from '../shared/data/rotation.js';
import { TRADERS } from '../shared/data/traders.js';
import { readings,kitMatches,facts,counterQuote,orderRows,boardLow } from '../client/ui/tradeValues.js';

const p=newProfile('Counter'),equip=p.inv.equip,gun=equip.primary;
const stack=(n,cost)=>({item:makeItem('545-standard',{n}),cost});
const rows=[stack(10,900),stack(30,1200),stack(20,910)];
assert.deepEqual(orderRows(rows,'unit').map(r=>r.cost),[1200,910,900]);
assert.deepEqual(orderRows(rows,'low').map(r=>r.cost),[900,910,1200]);
assert.deepEqual(orderRows(rows,'high').map(r=>r.cost),[1200,910,900]);
assert.equal(rows[0].cost,900);
const board=rows.map(({item,cost},i)=>({item,price:cost,id:i,mine:i===1}));
assert.equal(boardLow(rows[0].item,board),45.5);
assert.equal(boardLow(rows[0].item,board,2),90);
assert.equal(boardLow(gun,board),null);
assert(kitMatches(equip,rows[0].item).some(([slot])=>slot==='primary'));
assert(!kitMatches(equip,{id:'9mm-ball'}).some(([slot])=>slot==='primary'));
assert(kitMatches(equip,{id:'mod-brake'}).length>0);
const cycle=rotation(86400000),clean={id:cycle.short,n:1};
assert.equal(counterQuote(p,clean,cycle).price,askPrice(1,clean.id,1,cycle));
p.ration={day:cycle.day,used:3};
assert.equal(counterQuote(p,clean,cycle),null);
p.ration.used=0;
for(const t of TRADERS)Object.assign(p.traders[t.id],{rep:9,spent:9e5});
assert.equal(counterQuote(p,clean,cycle).price,askPrice(4,clean.id,1,cycle));
const original=structuredClone(equip);
const defs=itemsWhere(()=>true);
let previews=0;
for(const d of defs){
  const item=makeItem(d.id);
  const fields=new Map(facts(item));
  assert.equal(fields.get('Weight'),weightOf(item).toFixed(2)+' kg');
  for(const [label,value] of fields)assert(!/undefined|NaN|Infinity|null/.test(String(value)),d.id+' '+label);
  if(d.grid)assert([...fields.values()].some(v=>String(v).includes(d.grid.join('×'))),d.id);
  if(d.type==='mod')for(const [,base] of kitMatches(equip,item)){
    const trial={...base,mods:{...base.mods,[d.slot]:item}};
    const changes=readings(base,trial);
    assert.equal(changes.length,8);
    assert.equal(changes[0].to,weightOf(trial));
    assert(changes.every(x=>Number.isFinite(x.from)&&Number.isFinite(x.to)));
    previews++;
  }
}
assert(previews>0);
assert.deepEqual(equip,original);
console.log('Passed trade comparisons for '+defs.length+' definitions and '+previews+' compatible fittings.');
