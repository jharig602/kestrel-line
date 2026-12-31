import assert from 'node:assert/strict';
import { RECIPES } from '../shared/data/workshop.js';
import { EVIDENCE } from '../shared/data/evidence.js';
import { QUESTS,SCAV_QUESTS } from '../shared/data/quests.js';
import { levelOf,levelXp,STATIONS } from '../shared/data/traders.js';
import { makeItem,itemDef } from '../shared/items/registry.js';
import { addToGrid,countIn,makeInvGrid,everyItem } from '../shared/items/inventory.js';
import { newProfile,saveProfile,loadProfile,useStore } from '../server/profiles.js';
import { craft, collect } from '../server/economy.js';
import { minutesOf } from '../shared/data/workshop.js';
import { createRaid } from '../server/raid.js';
import { zoneAt } from '../shared/world/floors.js';
const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
assert.equal(new Set(RECIPES.map(r=>r.id)).size,RECIPES.length);
for(const r of RECIPES) {
  assert(STATIONS.find(s=>s.id===r.station).cost.length>=r.level);
  const p=newProfile('Test');
  p.stash=makeInvGrid(10,12);
  const start=structuredClone(p);
  assert(craft(p,r.id));assert.deepEqual(p,start);
  for(const [id,n] of Object.entries(r.needs))for(let i=0;i<n;i++)assert(addToGrid(p.stash,makeItem(id)));
  if (r.level) assert(craft(p,r.id));
  p.stations[r.station]=r.level;
  // It takes its time: nothing at first, and all of it when it is done.
  p.skills.craft=1e4;
  const t=Date.now();
  assert.equal(craft(p,r.id,t),null,r.id);
  assert.equal(countIn([p.stash],r.id),0);
  assert.equal(p.returns[0].at,t+minutesOf(r,p)*60000);
  assert.equal(collect(p,p.returns[0].at-1),0);assert(collect(p,p.returns[0].at)>0);assert(!p.returns.length);
  assert.equal(countIn([p.stash],r.id),r.n*r.piles);
  const output=[...everyItem({stash:p.stash,inv:p.inv})].find(it=>it.id===r.id && !it.fir);
  assert(output);
  assert(craft(p,r.id));
  if(itemDef(r.id).type==='weapon')assert.equal(output.mag,0);
  saveProfile(p);useStore(store);
  assert.equal(countIn([loadProfile(p.id).stash],r.id),r.n*r.piles);
}
// A full stash is no reason to wait: it is kept in the mail until there is room.
const tight={stations:{rack:1},stash:makeInvGrid(3,2),returns:[]};
for(const id of ['l-plate','l-tape'])assert(addToGrid(tight.stash,makeItem(id)));
assert(craft(tight,'__proto__'));
for(const e of EVIDENCE){
  const raid=createRaid(e.map,5,{populate:false}),c=[...raid.containers.values()].find(box=>box.evidence===e.id);
  assert.equal(c.evidence,e.id);assert(!c.locked);
  assert.equal(zoneAt(raid.map,c.x,c.y,c.z)?.id,e.zone);
  assert([...QUESTS,...SCAV_QUESTS].some(q=>q.goals.some(g=>g.item===e.id)));
}
const third=n=>Math.round(520*(n-1)**1.72)+600*(n-1);
const legacy=n=>Math.round(420*(n-1)**1.62);
for(let level=1;level<=25;level++){
  const p=newProfile('Legacy');delete p.xpCurve;
  p.xp=legacy(level);p.scav.xp=legacy(level+1)-1;
  saveProfile(p);useStore(store);
  const upgraded=loadProfile(p.id);
  assert.equal(upgraded.xp,third(level));
  assert(upgraded.scav.xp>=third(level)&&upgraded.scav.xp<third(level+1));
  useStore(store);assert.equal(loadProfile(p.id).xp,upgraded.xp);
}
console.log(RECIPES.length+' recipes, full stash rollback, evidence sites and both XP tracks passed.');
