import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { STATIONS } from '../shared/data/traders.js';
import { quest, GUESTS } from '../shared/data/quests.js';
import { RECIPES } from '../shared/data/workshop.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';
import { itemUses, goalNeed, matchesNeed, stockFor, eligible } from '../client/ui/itemLinks.js';

const p=newProfile('Test');
const active=id=>({s:'active',g:quest(id).goals.map(()=>0)});
p.quests.h1=active('h1');
p.scav.quests.s6=active('s6');
p.stash=makeInvGrid(10,20);
const wire=makeItem('l-wires',{fir:true}), bought=makeItem('l-wires',{fir:false}), bag=makeItem('bag-day');
bag.pack=makeInvGrid(4,4);
assert(addToGrid(bag.pack,wire));
assert(addToGrid(p.stash,bag));
assert(addToGrid(p.stash,bought));
p.inv.pockets=makeInvGrid(4,4);
assert(addToGrid(p.inv.pockets,makeItem('l-wires',{fir:true})));
const before=JSON.stringify({...p,inv:{...p.inv,bag:null}}),rows=itemUses(p,bought);
const one=(kind,target)=>rows.find(r=>r.kind===kind&&r.target===target);
assert.equal(one('upgrade','intel').have,2,'one in the stash and one in the pockets');
assert.equal(one('recipe','tool-sensor').have,2);
const q=one('quest','h1');
assert.equal(q.have,2);
assert.equal(stockFor(p,q.need),2);
p.inv.bag=makeInvGrid(4,4);assert(addToGrid(p.inv.bag,makeItem('l-wires',{fir:true})));
assert.equal(stockFor(p,q.need),3);
assert.equal(itemUses(p,bought).find(r=>r.kind==='recipe'&&r.target==='tool-sensor').have,3,'crafting takes from the backpack as well');
p.inv.bag=null;
assert(!eligible(bought,q.need)&&matchesNeed(bought,q.need)&&eligible(wire,q.need));
assert(eligible(bought,one('recipe','tool-sensor').need));
assert(!matchesNeed(makeItem('l-battery'),q.need));
assert.equal(JSON.stringify({...p,inv:{...p.inv,bag:null}}),before);
p.quests.h1.g[q.index]=q.n;
assert(!itemUses(p,wire).some(r=>r.target==='h1'));
assert(itemUses(p,makeItem('l-mittens')).some(r=>r.target==='s6'&&r.side==='scav'));
p.scav.quests[GUESTS]=active(GUESTS);
const keepsake=quest(GUESTS).goals[0].item;
assert(itemUses(p,makeItem(keepsake)).some(r=>r.target===GUESTS));
assert(matchesNeed(makeItem('l-water'),goalNeed({do:'use',tag:'drink'})));
assert(!goalNeed({do:'visit'}));
for(const station of STATIONS){
  for(const [level,[,parts]] of station.cost.entries()){
    p.stations[station.id]=level;
    for(const [id,n] of Object.entries(parts))
      assert(itemUses(p,makeItem(id)).some(r=>r.kind==='upgrade'&&r.target===station.id&&r.n===n));
  }
  p.stations[station.id]=station.cost.length;
  for(const id of Object.keys(station.cost.at(-1)[1]))
    assert(!itemUses(p,makeItem(id)).some(r=>r.kind==='upgrade'&&r.target===station.id));
}
for(const recipe of RECIPES)for(const [id,n] of Object.entries(recipe.needs))
  assert(itemUses(p,makeItem(id)).some(r=>r.kind==='recipe'&&r.target===recipe.id&&r.group===recipe.group&&r.n===n));
console.log('Requirement links passed for every station and recipe, both quest tracks, nested stock and raid eligibility.');
