import assert from 'node:assert/strict';
import { newProfile, saveProfile, loadProfile, useStore } from '../server/profiles.js';
import { accept, handOver, turnIn } from '../server/quests.js';
import { quest, GUESTS, ENCORE, SCAV_QUESTS } from '../shared/data/quests.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { guestCredits, SHELF, STREAMERS } from '../shared/items/streamers.js';
import { artwork } from '../client/ui/lootArt.js';

const ids='peanut mug shades wolf medal mask cookie root muffin shirt bear bacon halberd dice crown boots globe fedora'.split(' ').map(k=>'st-'+k);
assert.equal(GUESTS,'s13');
assert.deepEqual(Object.keys(guestCredits),ids.slice(7));
assert.deepEqual(quest(GUESTS).goals,ids.map(item=>({do:'give',n:1,item})));
const disk=new Map();
useStore({read:k=>disk.get(k)??null,write:(k,v)=>disk.set(k,v)});
const old=newProfile('Night porter');
old.stash=makeInvGrid(10,24);
const done=ids.map((_,i)=>Number(i===2 || i===13));
old.scav.quests.s13={s:'active',g:[...done]};
const uids=ids.map((id,i)=>{
  assert.deepEqual(artwork.get(id),{file:'loot2',cell:i});
  assert.ok(itemDef(id).price>=170000);
  const item=makeItem(id,{fir:true});
  assert.ok(addToGrid(old.stash,item));
  return item.uid;
});
saveProfile(old);
const p=loadProfile(old.id);
assert.deepEqual(p.scav.quests.s13.g,done);
for(const [i,id] of ids.entries()){
  assert.ok(p.stash.items.some(({item})=>item.id===id&&item.uid===uids[i]&&item.fir));
  if(!done[i]) assert.equal(handOver(p,GUESTS,i),null);
}
const money=p.money;
assert.equal(turnIn(p,GUESTS),null);
saveProfile(p);
const after=loadProfile(old.id);
assert.equal(after.scav.quests.s13.s,'done');
assert.ok(turnIn(after,GUESTS));
assert.equal(after.money,money+3000000);
assert.equal(after.stash.items.filter(({item})=>item.id==='l-goldmic').length,1);
assert.deepEqual(after.stash.items.map(({item})=>item.id).sort(),[ids[2],ids[13],'l-goldmic'].sort());
// The second shelf (asked for by the user: twice as many) comes after the first, with eighteen of its own, and the cabinet holds all of them.
const second=STREAMERS.slice(SHELF).map(([id])=>id), late=quest(ENCORE);
assert.equal(STREAMERS.length,36);assert.equal(new Set(STREAMERS.map(([,who])=>who)).size,36);assert.deepEqual(late.after,[GUESTS]);
assert.deepEqual(late.goals,second.map(item=>({do:'give',n:1,item})));
const cabinet=makeInvGrid(...itemDef('case-guest').grid);
for(const [id] of [...STREAMERS].sort((a,b)=>b[4]*b[5]-a[4]*a[5]))assert.ok(addToGrid(cabinet,makeItem(id)),id);
const own=['Ginger','Muffinmam','GordyT','Jakiepoobear','BuckysBacon','LuBu','Higalig','Alleona','Muck','HonoWondo','BogFather'];
assert.deepEqual(Object.values(guestCredits),own);
// An old cabinet grows, and keeps what is in it.
const box=makeItem('case-guest');box.pack=makeInvGrid(8,5);const bell=makeItem('st-mug',{fir:true});addToGrid(box.pack,bell);
const q=newProfile('Cabinet');q.stash=makeInvGrid(10,24);addToGrid(q.stash,box);saveProfile(q);
useStore({read:k=>disk.get(k)??null,write:(k,v)=>disk.set(k,v)});
const grown=loadProfile(q.id).stash.items.find(({item})=>item.id==='case-guest').item;
assert.deepEqual([grown.pack.w,grown.pack.h],itemDef('case-guest').grid);assert.equal(grown.pack.items[0].item.uid,bell.uid);
q.scav.quests.s13={s:'done',g:ids.map(()=>1)};
q.scav.xp=1e7;for(const j of SCAV_QUESTS)if(j!==late)q.scav.quests[j.id]={s:'done',g:[]};
assert.equal(accept(q,ENCORE),null);for(const id of second)assert.ok(addToGrid(q.stash,makeItem(id,{fir:true})));
assert.equal(handOver(q,ENCORE,'all'),null);assert.equal(turnIn(q,ENCORE),null);
console.log('Guest shelf retains partial credit and all legacy UIDs. One payout.');
