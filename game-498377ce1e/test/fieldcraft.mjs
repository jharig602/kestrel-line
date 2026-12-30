import assert from 'node:assert/strict';
import { notices } from '../client/ui/notices.js';
import { newProfile,useStore,loadProfile,saveProfile } from '../server/profiles.js';
import { rescaleXp, levelXp,levelOf,STATIONS } from '../shared/data/traders.js';
import { QUESTS } from '../shared/data/quests.js';
import { handOver } from '../server/quests.js';
import { makeItem,ITEMS } from '../shared/items/registry.js';
import { addToGrid,makeInvGrid } from '../shared/items/inventory.js';
import { hardware } from '../client/render/drops.js';
const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
assert.equal(levelOf(2050),2);
const third=n=>Math.round(520*(n-1)**1.72)+600*(n-1);
for(let i=1;i<50;i++) {
 const p=newProfile('return'),old=n=>Math.round(520*(n-1)**1.72);
 p.xpCurve=2;p.xp=old(i);p.scav.xp=old(i+1)-1;
 saveProfile(p);useStore(store);
 const u=loadProfile(p.id);
 assert.equal(u.xp,third(i));assert(u.scav.xp<third(i+1)&&u.scav.xp>=third(i));
}
// From the curve before this one: XP stays as earned, levels settle where it puts them, the mail says so, and it happens once.
for(let i=1;i<45;i++)for(const part of [0,.37,.999]) {
 const p=newProfile('third'),was=p.mail.length;
 p.xpCurve=3;p.xp=third(i)+Math.floor(part*(third(i+1)-third(i)));p.scav.xp=third(i+1)-1;
 saveProfile(p);useStore(store);
 const u=loadProfile(p.id),fell=levelOf(p.xp)<i||levelOf(p.scav.xp)<i;
 assert.equal(u.xp,p.xp);assert.equal(u.scav.xp,p.scav.xp);assert.equal(u.xpCurve,4);
 if(i<=5)assert.equal(levelOf(u.xp),i,'the first five levels are left alone');
 assert.equal(u.mail.length-was,fell?1:0);
 if(fell)assert(u.mail.at(-1).includes('(was '+i+')'));
 saveProfile(u);useStore(store);const again=loadProfile(p.id);assert.equal(again.xp,u.xp);assert.equal(again.mail.length,u.mail.length);
}
for(let i=1;i<60;i++)assert(levelXp(i+2)-levelXp(i+1)>levelXp(i+1)-levelXp(i),'every level costs more than the last');
// Whatever a damaged file says, the answer is a number, and it comes at once.
for(const curve of [undefined,2,3])for(const xp of [-1,-1e308,NaN,undefined,'x',null,1e308,Infinity]) {
 const got=rescaleXp(xp,curve);assert(Number.isFinite(got)&&got>=0&&levelOf(got)<3000);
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
