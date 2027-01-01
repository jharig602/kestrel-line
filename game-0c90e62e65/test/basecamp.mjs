import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { mapDef, mapIds } from '../shared/world/maps/index.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid, makeInventory, countIn, partsFound } from '../shared/items/inventory.js';
import { PROJECTS } from '../shared/data/projects.js';
import { questsFor } from '../shared/data/quests.js';
import { RECIPES } from '../shared/data/workshop.js';
import { supplies, loadoutReport } from '../client/ui/preflight.js';
import { destinationGroups, tasksForMap } from '../client/ui/mapTasks.js';

// Surplus stock of one ingredient cannot fill a deficit in another.
const spare=supplies({a:2,b:3},id=>id==='a'?40:1);
assert.deepEqual([spare.owned,spare.total,spare.full,spare.parts[1].missing],[3,5,false,2]);
for(const needs of [...PROJECTS.flatMap(s=>s.cost.map(c=>c[1])),...RECIPES.map(r=>r.needs)]){
  assert.equal(supplies(needs,id=>needs[id]).full,true);
  assert.equal(supplies(needs,()=>0).owned,0);
}
const p=newProfile('Test');
p.stash.items=[];
assert(addToGrid(p.stash,makeItem('l-screws',{fir:false})));
assert.equal(supplies({'l-screws':1},id=>partsFound(p,id)).full,false);
assert.equal(supplies({'l-screws':1},id=>countIn([p.stash],id)).full,true);

p.inv=makeInventory();
const warning=text=>loadoutReport(p).warnings.some(line=>line.includes(text));
assert(warning('No weapon')&&warning('No medical')&&warning('No body armour'));
const gun=p.inv.equip.sidearm=makeItem('pistol-mk3',{mag:3});
gun.fouling=67;
p.inv.equip.helmet=makeItem('helm-liner');
p.inv.equip.helmet.durability=0;
p.insured=[gun.uid];
assert(!warning('No weapon')&&warning('only 3 rounds')&&warning('67% fouling')&&warning('0% condition'));
assert.deepEqual(loadoutReport(p).covered,[gun]);
const {issues}=loadoutReport(p);
assert.equal(issues.find(v=>v.action==='repair').item,p.inv.equip.helmet);
assert.equal(issues.find(v=>v.action==='clean').item,gun);
assert(issues.some(v=>v.action==='ammo') && issues.some(v=>v.action==='med'));
assert(addToGrid(p.inv.pockets,makeItem('med-bandage')));
assert(warning('No heavy bleed treatment'));
assert(addToGrid(p.inv.pockets,makeItem('med-tourniquet')));
assert(!warning('bleed treatment'));

for(const side of ['scav','contractor']){
  const log=side==='scav'?p.scav.quests:p.quests;
  for(const q of questsFor(side))log[q.id]={s:'active',g:q.goals.map(()=>0)};
}
const before=JSON.stringify(p);
for(const id of mapIds()){
  const map=mapDef(id),{local}=tasksForMap(p,map);
  for(const mode of ['Story','Location']){
    const groups=destinationGroups(local,map,mode);
    const rows=[...groups.values()].flat();
    assert.equal(rows.length,local.length);
    assert(local.every(r=>rows.includes(r)));
    for(const key of groups.keys())assert(key&&!key.includes('undefined'));
  }
}
const map=mapDef('checkpoint'),entries=tasksForMap(p,map).local;
assert(destinationGroups(entries,map,'Story').has('Train 217'));
assert(destinationGroups(entries,map,'Location').size>1);
loadoutReport(p);
assert.equal(JSON.stringify(p),before);
console.log('Passed station and recipe supplies, kit checks, per-piece insurance and deployment groupings.');
