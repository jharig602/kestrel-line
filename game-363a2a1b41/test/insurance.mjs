import assert from 'node:assert/strict';
import { hello, ask, goodbye, crossOff } from '../server/session.js';
import { useStore, newProfile } from '../server/profiles.js';
import { insuranceQuote, insure, claim, collect, sell, buyBack, INSURANCE } from '../server/economy.js';
import { tickRaid, extractBlocked } from '../server/raid.js';
import { S2C } from '../shared/net/protocol.js';
import { RAID } from '../shared/tuning.js';
import { makeItem, valueOf } from '../shared/items/registry.js';
import { layOut, takeItem, addToGrid } from '../shared/items/inventory.js';

const files=new Map(), store={read:key=>files.get(key),write:(key,value)=>files.set(key,value)};
useStore(store);
function login(token) {
  const c={id:'owner',close(){},send(m){
    if(m.t===S2C.ANSWER) this.error=m.err;
    if(m.t===S2C.PROFILE) this.view=structuredClone(m.p);
  }};
  hello(c,{token,name:'Owner'});
  return c;
}
let c=login();
const request=(op,params={})=>{
  c.error='No reply';
  ask(c,{op,...params,i:1});
  assert(!c.error,op+' / '+c.error);
};
const deploy=()=>{
  request('deploy',{role:'pmc',map:'checkpoint'});
  return c.raid.players.get(c.id);
};
const extract=player=>{
  const raid=c.raid,e=player.exits.find(e=>!extractBlocked(raid,player,e));
  Object.assign(player.actor,{x:e.x,y:e.y,z:e.z});
  player.zone=e;player.extract=RAID.EXTRACT_SECONDS;
  tickRaid(raid);
  assert.equal(c.profile.last.how,'extracted');
  request('leave');
};
c.profile.traders.marchetti.rep=1;
const first=insuranceQuote(c.profile), money=c.profile.money;
request('insure');
const original=[...c.profile.insured];
assert(first>0 && original.length===4);
assert.equal(c.profile.money,money-first);
for(let i=0;i<2;i++) {
  extract(deploy());
  assert.deepEqual(c.view.insured,original,'successful raids keep the policy');
  assert.equal(c.view.insureCost,0);
  const before=c.profile.money;
  assert(insure(c.profile));
  assert.equal(c.profile.money,before);
}
// Reload from the actual save between raids.
const token=c.profile.id;
goodbye(c);useStore(store);c=login(token);
assert.deepEqual(c.view.insured,original);
assert.equal(c.view.insureCost,0);
const helmet=c.profile.inv.equip.helmet.uid;
const rig=c.profile.inv.equip.body.uid;
request('quick',{uid:helmet});
const player=deploy();
request('drop',{uid:rig});
extract(player);
assert(!c.view.insured.includes(rig),'leaving gear behind ends coverage');
assert(c.view.insured.includes(helmet),'gear left at home stays insured');
assert.equal(c.view.insureCost,0);
const replacement=makeItem('rig-canvas');
assert(addToGrid(c.profile.stash,replacement));
request('quick',{uid:replacement.uid});
const cost=Math.ceil(valueOf(replacement)*INSURANCE.rate);
assert.equal(c.view.insureCost,cost,'same model, different policy');
const before=c.profile.money;
c.profile.money=0;
assert.match(insure(c.profile),/afford/);
assert(!c.profile.insured.includes(replacement.uid));
c.profile.money=before;
request('insure');
assert.equal(c.profile.money,before-cost);
const spare=makeItem('pistol-mk3');
assert(addToGrid(c.profile.inv.bag,spare));
request('insure');
const lost=deploy(), raid=c.raid, rifle=lost.actor.weapon.uid;
request('leave');tickRaid(raid);
assert.equal(c.profile.last.how,'killed');
assert.deepEqual(c.profile.insured,[helmet],'only the stashed helmet is still insured');
const parcel=c.profile.returns.find(r=>r.from==='Marchetti');
assert.equal(parcel.items.length,4);
assert(parcel.items.some(it=>it.uid===spare.uid));
assert(!parcel.items.some(it=>it.pack));
assert.equal(collect(c.profile,parcel.at-1),0);
assert.equal(collect(c.profile,parcel.at),4);
assert.deepEqual(c.profile.insured,[helmet]);
request('leave');
request('quick',{uid:helmet});
assert.equal(c.view.insureCost,0);
request('quick',{uid:rifle});
assert.equal(c.view.insureCost,Math.ceil(valueOf(c.profile.inv.equip.primary)*INSURANCE.rate));
request('insure');
assert.equal(c.view.insureCost,0);
assert(c.view.insured.includes(helmet) && c.view.insured.includes(rifle));
console.log('Repeated extraction, save reload, stashing, dropped gear, partial quotes and paid renewal passed.');

// A looted item has no remaining policy and no duplicate in the return mail.
const q=newProfile('Squad');
q.traders.marchetti.rep=1;
const gun=q.inv.equip.primary, lid=q.inv.equip.helmet;
assert.equal(insure(q),null);
const ids=claim(q,[gun],123);
assert.deepEqual(ids,[gun.uid]);
assert.deepEqual(claim(q,[gun],123),[]);
assert.equal(q.returns.length,1);
const grid=layOut(q.inv);
assert(takeItem({loot:grid},gun.uid));
crossOff(q.id,ids,{ground:new Map([['body',{grid}]])},'body');
assert.equal(q.returns.length,0);
assert(!q.insured.includes(gun.uid));
assert(q.insured.includes(lid.uid));
assert.equal(insure(q),null);
assert(q.insured.includes(gun.uid));
q.traders.vessel.rep=1;
assert.equal(sell(q,'vessel',gun.uid),null);
assert.equal(buyBack(q,{id:q.buyback[0].id,quoted:q.buyback[0].price}),null);
assert(!q.insured.includes(gun.uid));
console.log('Backpack contents, duplicate claims, looting and buyback passed.');
