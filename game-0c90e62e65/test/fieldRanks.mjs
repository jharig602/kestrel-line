import assert from 'node:assert/strict';
import { addToGrid, makeInvGrid, everyItem, locate, countIn, consume } from '../shared/items/inventory.js';
import { makeItem, valueOf, itemDef } from '../shared/items/registry.js';
import { tidy } from '../shared/items/tidy.js';
import { rankOf, nextRank, ranks } from '../shared/data/ranks.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { useStore, saveProfile, newProfile, loadProfile } from '../server/profiles.js';
import { bestOffer } from '../shared/data/traders.js';
import { sellBest, buyBack } from '../server/economy.js';

const disk=new Map(),store={read:k=>disk.get(k),write:(k,v)=>disk.set(k,v)};
useStore(store);
const p=newProfile('Keeper');
p.stash=makeInvGrid(10,50);
const put=(id,opt)=>{const item=makeItem(id,opt);assert(addToGrid(p.stash,item));return item;};
for(const c of ['trunk','junk','guns','value','med','rounds','guest']) put('case-'+c);
const carried=structuredClone(p.inv);
const bag=put('bag-line');bag.pack=makeInvGrid(...itemDef(bag.id).grid);
assert(addToGrid(bag.pack,makeItem('l-tape')));
const items=[
  ['l-water','med'],['med-bandage','med'],['l-tape','junk'],['l-tags','value'],
  ['st-dice','guest'],['carbine-line','guns'],['mod-reflex','guns'],['mag-carbine-line','rounds'],
  ['545-standard','rounds'],['helm-liner','trunk']
].map(([id,box])=>[put(id,{fir:true}),box]);
const old=[...everyItem(p)].map(i=>i.uid).sort();
assert.equal(tidy(p),null);
for(const [item,box] of items) {
  const spot=locate(p,item.uid);
  assert.equal(locate(p,spot.c.slice(5)).item.id,'case-'+box,item.id);
}
assert.deepEqual([...everyItem(p)].map(i=>i.uid).sort(),old);
assert.deepEqual(p.inv,carried);
assert.deepEqual(locate(p,bag.uid).item,bag);
const first=structuredClone(p.stash);
tidy(p);
assert.deepEqual(first,p.stash);
// A full first tin can absorb exactly two rounds. Preserve the rest, including FIR status.
p.stash=makeInvGrid(10,20);
const tin=put('case-rounds');tin.pack=makeInvGrid(5,5);
const ammo='545-standard',max=itemDef(ammo).stack;
for(let i=0;i<25;i++)assert(addToGrid(tin.pack,makeItem(ammo,{n:i===24?max-2:max,fir:true})));
const stack=put(ammo,{fir:true,n:15}),shop=put(ammo,{n:4});
tidy(p);
assert.equal(locate(p,stack.uid).item.n,13);
assert.equal(locate(p,shop.uid).item.n,4);
assert.equal(countIn([p.stash],ammo),25*max+17);
const tin2=put('case-rounds');tidy(p);
assert.equal(locate(p,stack.uid).c,'pack:'+tin2.uid);
assert.equal(locate(p,shop.uid).c,'pack:'+tin2.uid);
assert.equal(countIn([p.stash],ammo),25*max+17);
console.log('Matched all case types. Full cases, repeated sorting and partial stacks passed.');

const raid=createRaid('checkpoint',123);
const join=(id,level,role='pmc')=>joinRaid(raid,{id,send(){}},id,{level,role,profileId:'a'.repeat(32)});
const a=join('Falcon',18), b=join('Robin',7), c=join('Sparrow',5,'scav');
const pockets=b.inv.pockets;
pockets.items=[];
for(let i=0;i<pockets.h*pockets.w;i++) assert(addToGrid(pockets,makeItem('l-tape')));
function drop(victim,killer,weapon,part,bled=false){
  const actor=victim.actor;
  actor.health.alive=actor.alive=false;
  actor.killer={id:killer.actor.id,name:killer.actor.name,weaponId:weapon,part,bled,metres:17};
  tickRaid(raid);tickRaid(raid);
  const g=raid.ground.get('c'+actor.id).grid.parts.pockets;
  const tags=g.items.filter(e=>e.item.dogtag);
  assert.equal(tags.length,1);
  assert(!JSON.stringify(tags).includes('a'.repeat(32)));
  return tags[0].item;
}
const tag=drop(b,a,'carbine-line','head');
assert.equal(tag.id,'l-tags');assert(tag.fir);
assert.deepEqual(tag.dogtag,{name:'Robin',killer:'Falcon',level:7,weapon:'carbine-line',part:'head',cause:'Shot',metres:17,map:'checkpoint'});
assert.equal(pockets.items.length,pockets.h*pockets.w);
const scav=drop(c,c,'g-frag','thorax');
assert.equal(scav.id,'l-scav-tags');
assert.equal(scav.dogtag.cause,'Explosion');assert.equal(scav.dogtag.killer,'Self');
const high=drop(a,b,'carbine-line','neck',true);
assert.equal(high.dogtag.cause,'Bled out');
const legacy=makeItem('l-tags',{fir:true});
assert.equal(valueOf(legacy),3200);
assert(valueOf(high)>valueOf(tag) && valueOf(tag)>valueOf(legacy));
assert(bestOffer(p,high).price>bestOffer(p,tag).price);
put('case-value');put('case-tags');
for(const it of [legacy,high,scav,tag]) assert(addToGrid(p.stash,it));
tidy(p);
// The box for tags and nothing else comes before the strongbox.
assert.equal(locate(p,high.uid).c,'pack:'+p.stash.items.find(e=>e.item.id==='case-tags').item.uid);
assert.equal(consume([p.stash],'l-tags',1,true),1);
assert(!locate(p,legacy.uid));
assert(locate(p,scav.uid));
saveProfile(p);useStore(store);
const restored=loadProfile(p.id);
assert.deepEqual(locate(restored,high.uid).item.dogtag,high.dogtag);
const quoted=bestOffer(restored,high).price;
assert.equal(sellBest(restored,high.uid,quoted),null);
assert.equal(buyBack(restored,{id:restored.buyback[0].id,quoted}),null);
assert.deepEqual(locate(restored,high.uid).item.dogtag,high.dogtag);
for(const [min,name] of ranks) {
  assert.equal(rankOf(min),name);
  assert.equal(nextRank(min-1)[1],name);
}
console.log('Full pockets, tags, values, persistence, hand-ins, buyback and rank thresholds passed.');
