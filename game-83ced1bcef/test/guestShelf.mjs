import assert from 'node:assert/strict';
import { newProfile, saveProfile, loadProfile, useStore } from '../server/profiles.js';
import { handOver, turnIn } from '../server/quests.js';
import { quest, GUESTS } from '../shared/data/quests.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { guestCredits } from '../shared/items/streamers.js';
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
console.log('Guest shelf retains partial credit and all legacy UIDs. One payout.');
