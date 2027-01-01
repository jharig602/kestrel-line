import assert from 'node:assert/strict';
import { makeItem, itemDef, weightOf } from '../shared/items/registry.js';
import { addToGrid, makeInventory, makeInvGrid, moveItem, locate, stow, countCarried,
  carriedWeight, everyItem, layOut, topUp, takeItem } from '../shared/items/inventory.js';
import { service, spares } from '../shared/items/magazines.js';
import { createRaid, joinRaid, raidAsk, tickRaid, acceptCommands } from '../server/raid.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { claim } from '../server/economy.js';
import { useStore, loadProfile, saveProfile, newProfile } from '../server/profiles.js';
import { bestOffer } from '../shared/data/traders.js';
const disk=new Map(),store={read:k=>disk.get(k),write:(k,v)=>disk.set(k,v)};
useStore(store);

const build=(type='canvas')=>{
  const ctx={inv:makeInventory(),stash:makeInvGrid(10,15)};
  for(const id of ['rig-'+type,'bag-sling']) assert(stow(ctx,makeItem(id)));
  return ctx;
};
for(const [kind,n] of Object.entries({canvas:2,scout:3,linesman:4,quartermaster:6,revetment:8})){
  const ctx=build(kind), {inv}=ctx, body=inv.equip.body;
  const water=makeItem('l-water');
  assert(stow(ctx,water));
  assert.equal(locate(ctx,water.uid).c,'bag');
  assert(moveItem(ctx,water.uid,{c:'pack:'+body.uid}));
  assert(!body.pack);
  const base=carriedWeight(inv);
  const supplies=Array.from({length:n},(_,i)=>makeItem(i===0?'545-ap':i%2?'mag-carbine-line':'g-frag'));
  for (const item of supplies) {
    assert(stow(ctx,item));
    assert.equal(locate(ctx,item.uid).root,'rig');
  }
  assert.equal(body.pack.w*body.pack.h,n);
  assert(Math.abs(carriedWeight(inv)-base-supplies.reduce((s,i)=>s+weightOf(i),0))<1e-7);
  const extra=makeItem('g-smoke');
  assert(stow(ctx,extra));
  assert.equal(locate(ctx,extra.uid).root,'bag');
  while(addToGrid(inv.bag,makeItem('l-tape'))) {}
  const spill=makeItem('g-flash');
  assert(stow(ctx,spill));
  assert.equal(locate(ctx,spill.uid).root,'pockets');
}
const plain={inv:makeInventory()};
assert(stow(plain,makeItem('g-smoke')));
assert.equal(plain.inv.pockets.items.length,1);
console.log('All five capacities, filters, weight, overflow and unarmored pickup passed.');

const ctx=build('linesman'), {inv,stash}=ctx, rig=inv.equip.body;
const gun=inv.equip.primary=makeItem('carbine-line',{mag:9});
const original=gun.magazine.uid;
assert.equal(service(ctx,{op:'eject',uid:gun.uid}),null);
assert.equal(locate(ctx,original).root,'rig');
assert.equal(service(ctx,{op:'unload',uid:original}),null);
const ammo=rig.pack.items.find(e=>e.item.id==='545-standard').item;
assert.equal(countCarried(inv,ammo.id),9);
assert(addToGrid(stash,makeItem(ammo.id,{n:3})));
assert.equal(topUp(ctx,ammo.uid),null);
assert.equal(service(ctx,{op:'load',uid:original,ammo:ammo.id}),null);
assert.equal(spares(inv,gun)[0].mag,12);
assert.equal(countCarried(inv,ammo.id),0);
const spare=makeItem('rig-scout');
assert(addToGrid(stash,spare));
assert.equal(moveItem(structuredClone(ctx),rig.uid,{c:'bag'}),null,'with what is in its pockets');
assert.equal(moveItem(ctx,spare.uid,{c:'equip',slot:'body'}),null);
assert.equal(locate(ctx,original).root,'stash');
assert.equal(spares(inv,gun).length,0);
assert.equal(moveItem(ctx,rig.uid,{c:'equip',slot:'body'}),null);
assert.equal(locate(ctx,original).root,'rig');
assert.equal(takeItem(ctx,rig.uid,true),null);
const p=newProfile('Scout');Object.assign(p,ctx);
assert.equal(bestOffer(p,rig),null);
saveProfile(p);useStore(store);
const saved=loadProfile(p.id);
assert.equal(locate(saved,original).root,'rig');
assert.equal(locate(saved,original).item.mag,12);
p.insured=[rig.uid];claim(p,[rig]);
assert(!p.returns.at(-1).items[0].pack);
const corpse={loot:layOut(inv)};
assert.equal(locate(corpse,original).root,'loot');
assert.equal([...everyItem(corpse)].filter(i=>i.uid===original).length,1);
console.log('Eject, unload, top-up, reload, swap, save, sale guards, insurance and corpse contents passed.');

const raid=createRaid('checkpoint',731,{populate:false});
const q=joinRaid(raid,{id:1,send(){}},'Scout',{inv});
const act=(op,args)=>{
  const result=raidAsk(raid,q.conn,{op,...args});
  for(let i=0;i<60&&q.action?.kind==='transfer';i++)tickRaid(raid);
  return result;
};
const {x,y,z}=q.actor;
const loose=makeItem('l-tape'), frag=makeItem('g-frag');
raid.ground.set('loose',{id:'loose',x,y,z,item:loose});
assert.equal(act('search',{id:'loose'}),null);
assert.equal(locate(ctx,loose.uid).root,'bag');
const grid=makeInvGrid(3,3);
assert(addToGrid(grid,frag));
raid.ground.set('box',{id:'box',name:'Supply crate',x,y,z,grid});
q.open='box';
assert.equal(act('take',{uid:frag.uid}),null);
assert.equal(locate(ctx,frag.uid).root,'rig');
act('close');
assert.equal(act('throw',{kind:'frag',angle:0,distance:4}),null);
assert.equal(countCarried(inv,'g-frag'),0);
raid.world.thrown=[];
for(let seq=1;seq<240&&gun.mag===0;seq++){
  acceptCommands(raid,q.conn,[{...emptyCommand(seq),buttons:seq===1?BTN.RELOAD:0}]);
  tickRaid(raid);
}
assert.equal(gun.magazine.uid,original);
assert.equal(gun.mag,12);
const other=makeItem('rig-scout');
other.pack=makeInvGrid(...itemDef(other.id).grid);
assert(addToGrid(other.pack,makeItem('g-smoke')));
// With no room for it in the backpack it is opened where it lies.
q.inv.bag=null;
raid.ground.set('loose-armor',{id:'loose-armor',x:q.actor.x,y:q.actor.y,z:q.actor.z,item:other});
assert.equal(act('search',{id:'loose-armor'}),null);
assert.equal(q.open,'loose-armor');
assert(act('move',{uid:loose.uid,to:{c:'loot'}}));
assert.equal(other.pack.items.length,1);
console.log('Live raid floor, quick take, throw, timed reload and discarded armor filters passed.');
