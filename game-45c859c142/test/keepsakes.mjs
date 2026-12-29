import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { STREAMERS } from '../shared/items/streamers.js';
import { addToGrid, locate } from '../shared/items/inventory.js';
import { bestOffer } from '../shared/data/traders.js';
import { useStore, newProfile } from '../server/profiles.js';
import { fillContainer } from '../server/loot.js';
import { sellBest } from '../server/economy.js';
import { lacking } from '../server/quests.js';

const ids=STREAMERS.map(([id])=>id), box={kind:'safe',gw:10,gh:10};
const next=(rng,want)=>fillContainer(box,rng,1,want).items.find(e=>ids.includes(e.item.id))?.item;
const a=makeRng(412),b=makeRng(412),c=makeRng(412),d=makeRng(412);
let total=0,duplicates=0,early=0;
const last=[ids[0]], most=ids.slice(1), completed=new Set(), copies=[];
for(let i=0;i<7000;i++){
  const fresh=next(a,ids),late=next(b,last),done=next(c,[]),first=next(d,most);
  assert.equal(!!fresh,!!late);
  assert.equal(!!fresh,!!first);
  assert.equal(fresh?.id,done?.id);
  if(!fresh) continue;
  assert(late.fir && first.fir && done.fir);
  completed.add(done.id);
  total++;
  if(late.id!==last[0])duplicates++;
  if(first.id===ids[0]) { early++;copies.push(first); }
}
assert.equal(a.next(),b.next());
assert.equal(completed.size,ids.length);
assert(duplicates/total>.21 && duplicates/total<.29);
assert(early>1 && early/total<.07);
useStore({read:()=>null,write(){}});
const p=newProfile('Collector');
p.traders.marchetti.rep=1;
const [keep,sell]=copies;
assert(addToGrid(p.stash,keep));assert(addToGrid(p.stash,sell));
const offer=bestOffer(p,sell), cash=p.money;
assert(offer.price>0);
assert(!sellBest(p,sell.uid,offer.price));
assert.equal(p.money,cash+offer.price);
assert(!locate(p,sell.uid) && locate(p,keep.uid));
assert(!lacking(p).includes(keep.id));
console.log({total,duplicates,early,completed:completed.size,payout:offer.price});
