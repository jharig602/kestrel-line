import assert from 'node:assert/strict';
import { notices } from '../client/ui/notices.js';
import { newProfile,useStore,loadProfile,saveProfile } from '../server/profiles.js';
import { levelXp,levelOf,STATIONS } from '../shared/data/traders.js';
import { QUESTS } from '../shared/data/quests.js';
import { handOver } from '../server/quests.js';
import { makeItem,ITEMS } from '../shared/items/registry.js';
import { addToGrid,makeInvGrid } from '../shared/items/inventory.js';
import { hardware } from '../client/render/drops.js';
const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
assert.equal(levelOf(2050),2);
for(let i=1;i<50;i++) {
 const p=newProfile('return'),old=n=>Math.round(520*(n-1)**1.72);
 p.xpCurve=2;p.xp=old(i);p.scav.xp=old(i+1)-1;
 saveProfile(p);useStore(store);
 const u=loadProfile(p.id);
 assert.equal(u.xp,levelXp(i));assert.equal(levelOf(u.scav.xp),i);
}
const p=newProfile('new');
assert([...notices(p).tasks.values()].includes('New'));
p.stash=makeInvGrid(15,30);
const s=STATIONS[0], [money,needs]=s.cost[0];
for(const [id,n] of Object.entries(needs))for(let j=0;j<n;j++)addToGrid(p.stash,makeItem(id,{fir:true}));
p.money=money-1;assert(!notices(p).build.has(s.id));
p.money++;assert(notices(p).build.has(s.id));
const q=QUESTS.find(q=>q.goals.some(g=>g.do==='give')),i=q.goals.findIndex(g=>g.do==='give'),g=q.goals[i];
p.quests[q.id]={s:'active',g:q.goals.map(()=>0)};
addToGrid(p.stash,makeItem(g.item,{fir:false}));
assert(!notices(p).tasks.has(q.id));
addToGrid(p.stash,makeItem(g.item,{fir:true}));
assert.equal(notices(p).tasks.get(q.id),'Hand in');
assert(!handOver(p,q.id,i));
assert.notEqual(notices(p).tasks.get(q.id),'Hand in');
for(const d of Object.values(ITEMS))if(['weapon','mod','drone'].includes(d.type)){
 const geo=hardware(d);
 assert(geo.index.count && geo.attributes.position.array.every(Number.isFinite),d.id);
 geo.dispose();
}
console.log('Level migration, task and construction notices and equipment meshes passed.');
