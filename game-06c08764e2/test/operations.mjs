import assert from 'node:assert/strict';
import { newProfile,mend,saveProfile,loadProfile,useStore } from '../server/profiles.js';
import { capture,saveKit,applyKit,kitQuote } from '../server/loadouts.js';
import { board,settleContracts } from '../server/contracts.js';
import { makeInventory,addToGrid,makeInvGrid,carriedGrids,everyItem,pointsIn } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { loadOrder,pushRounds } from '../shared/items/feed.js';
import { cleanAtHome } from '../server/maintenance.js';

const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
const p=newProfile('Loadout'),slot=1;
const gun=p.inv.equip.primary;
gun.mag=12;pushRounds(gun,'545-ap',4);
gun.mods.optic=makeItem('mod-reflex');
p.insured=[gun.uid];
addToGrid(p.inv.secure,makeItem('wallet'));
const current=structuredClone(p.inv);
assert.equal(saveKit(p,{slot,name:'North'}),null);
p.lastKit=capture(p.inv,'Previous deployment');
saveProfile(p);useStore(store);
assert.deepEqual(loadProfile(p.id).loadouts,p.loadouts);
assert(!JSON.stringify(p.loadouts).includes('uid'));
const quote=kitQuote(p,{slot});
assert.equal(quote.total,0);assert.equal(quote.error,null);
assert.equal(applyKit(p,{slot,quote}),null);
assert.equal(p.inv.equip.primary.uid,gun.uid);
assert.equal(p.inv.equip.primary.magazine.uid,gun.magazine.uid);
assert.deepEqual(loadOrder(p.inv.equip.primary),loadOrder(gun));
assert.deepEqual(p.inv.secure,current.secure);
assert.deepEqual(p.insured,[gun.uid]);
assert.deepEqual(capture(p.inv,'North'),p.loadouts[slot]);
assert.match(saveKit(p,{slot:'last'}),/preset/);
// Rebuilding after death must buy physical items and cannot obtain locked ammo.
p.inv=makeInventory();p.stash=makeInvGrid(10,20);p.money=500000;
p.lastKit.rows[0].parts=[];
assert(kitQuote(p,{slot:'last'}).error);
const request={slot:'last',budget:true};
const bill=kitQuote(p,request);
assert(!bill.error,bill.error);assert(bill.total>0&&bill.swaps.length>0);
const before=structuredClone(p);
assert(applyKit(p,{...request,quote:{...bill,total:0}}));assert.deepEqual(p,before);
assert.equal(applyKit(p,{...request,quote:bill}),null);
assert.equal(before.money-p.money,bill.total);
assert.deepEqual(loadOrder(p.inv.equip.primary),[['545-standard',16]]);
assert.notEqual(p.inv.equip.primary.uid,gun.uid);
assert.equal(p.inv.equip.body.pack.items.length,2);
assert.deepEqual(p.inv.bag.items.map(e=>e.item.id),current.bag.items.map(e=>e.item.id));
assert(applyKit(p,{...request,quote:bill}));
p.inv.equip.secondary=makeItem('rifle-heron');
p.stash=makeInvGrid(1,1);addToGrid(p.stash,makeItem('l-water'));
const blocked=structuredClone(p);
assert.match(kitQuote(p,request).error,/room/);
assert.deepEqual(p,blocked);
const w=p.inv.equip.primary;w.fouling=55;
assert(cleanAtHome(p,{uid:w.uid}));p.stations.bench=1;
const owed=p.money;
assert(!cleanAtHome(p,{uid:w.uid}));assert.equal(p.money,owed-450);
assert.equal(w.fouling,0);assert(p.skills.maintenance>0);
assert(cleanAtHome(p,{uid:w.uid}));assert.equal(p.money,owed-450);
w.fouling=22;addToGrid(p.inv.pockets,makeItem('l-clean'));
assert.equal(cleanAtHome(p,{uid:w.uid,kit:true}),null);
assert.equal(w.fouling,0);assert.equal(p.money,owed-450);
{
  p.stash=makeInvGrid(10,18);
  const grids=[p.stash,...carriedGrids(p.inv)],kit=[...everyItem({inv:p.inv})].find(i=>i.id==='l-clean');
  assert.equal(kit.left,178);
  // The nearly finished one goes first and is gone, the rest comes out of the next; a part of a point still costs one.
  kit.left=10;const spare=makeItem('l-clean');assert(addToGrid(p.stash,spare));
  w.fouling=30.4;assert.equal(cleanAtHome(p,{uid:w.uid,kit:true}),null);
  assert.equal(w.fouling,0);assert.equal(pointsIn(grids,'l-clean'),179);assert.equal(spare.left,179);
  // Not enough takes off what it can.
  spare.left=20;w.fouling=50;assert.equal(cleanAtHome(p,{uid:w.uid,kit:true}),null);
  assert.equal(w.fouling,30);assert.equal(pointsIn(grids,'l-clean'),0);
  assert.match(cleanAtHome(p,{uid:w.uid,kit:true}),/kit/);assert.equal(w.fouling,30);
  // One saved before kits had points is a full one.
  const old=makeItem('l-clean');delete old.left;assert(addToGrid(p.stash,old));
  assert.equal(pointsIn([mend(JSON.parse(JSON.stringify(p))).stash],'l-clean'),200);
  w.fouling=0;
}

const now=Date.UTC(2026,11,23,12);
const s={kills:[{weapon:'revolver-wren'}],zones:[],loot:[],xp:0,looted:130000,damage:80,lifts:1,assists:1};
const mate={actor:{alive:true,id:2},stats:s,squad:'blue',outcome:'extracted'};
const man={actor:{id:1},stats:s,inv:makeInventory(),role:'pmc',squad:'blue',rescued:new Set([mate]),contributed:true,teamHaul:260000,
  raidRef:{players:new Map([[1,mate],[2,{squad:'red'}]])}};
man.raidRef.players.set(0,man);
const r={how:'extracted',seconds:151,stats:s};
p.strange={gun:{turn:Math.floor(now/864e5),id:'rifle-drift'}}; // not the gun of these kills, which would pay the second time
const start=p.money;settleContracts(p,man,r,now);
assert.equal(r.team.length,2);assert(p.money>=start+61000);
assert.equal(p.crewStats.lifts,1);assert.equal(p.crewStats.assists,1);
assert(r.bounties.some(b=>b.name==='Shared freight'));assert(r.bounties.some(b=>b.name==='Lifeline'));
const paid=p.money;settleContracts(p,man,r,now);assert.equal(p.money,paid);
assert(board(p,now).some(j=>j.done===j.target));
assert(board(p,now+86400000).filter(j=>j.group==='Daily').every(j=>!j.done));
assert(board(p,now+7*86400000).every(j=>!j.done));
const other=newProfile('Scavenger');
settleContracts(other,{...man,role:'scav'},r,now);assert(!other.contracts);
console.log('Loadout identity, feed order, purchases, blocked kits, maintenance and timed contract rewards passed.');
