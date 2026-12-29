import assert from 'node:assert/strict';
import {createRaid,joinRaid,raidAsk,tickRaid} from '../server/raid.js';
import {makeItem,itemDef} from '../shared/items/registry.js';
import {makeInventory,makeInvGrid,addToGrid,locate,stow,stowLoot,layOut} from '../shared/items/inventory.js';
import {service} from '../shared/items/magazines.js';
import {RAID} from '../shared/tuning.js';

const dress=(rig='rig-sorter')=>{
  const inv=makeInventory();
  if(rig)assert(stow({inv},makeItem(rig)));
  assert(stow({inv},makeItem('bag-day')));
  return inv;
};
const fill=g=>{while(addToGrid(g,makeItem('l-tape'))){}};
const combat=['545-ap','mag-carbine-line','g-smoke'];
const personal=['med-bandage','med-kick','l-water','l-rusks'];
const ordinary=['l-pliers','l-tape'];
for(const id of [...combat,...personal,...ordinary]){
  const inv=dress(),item=makeItem(id);
  assert(stowLoot(inv,item));
  assert.equal(locate({inv},item.uid).root,combat.includes(id)?'rig':personal.includes(id)?'pockets':'bag',id);
}
for(const id of [...combat,...personal]){
  const inv=dress('rig-canvas'),rig=inv.equip.body;
  rig.pack=makeInvGrid(...itemDef(rig.id).grid);
  while(addToGrid(rig.pack,makeItem('g-smoke'))){}
  const a=makeItem(id);
  assert(stowLoot(inv,a));
  assert.equal(locate({inv},a.uid).root,'pockets',id);
  if(id==='545-ap')a.n=itemDef(id).stack;
  fill(inv.pockets);
  const b=makeItem(id);
  assert(stowLoot(inv,b));
  assert.equal(locate({inv},b.uid).root,'bag',id);
}
{
  const inv=dress(null),ammo=makeItem('545-ap');
  assert(stowLoot(inv,ammo));
  assert.equal(locate({inv},ammo.uid).root,'pockets');
  const gun=inv.equip.primary=makeItem('carbine-line',{mag:5});
  const mag=gun.magazine.uid;
  assert.equal(service({inv},{op:'eject',uid:gun.uid}),null);
  assert.equal(locate({inv},mag).root,'pockets');
  assert.equal(service({inv},{op:'unload',uid:mag,one:true}),null);
  assert(!inv.bag.items.length);
}
{
  // A partly filled rig stack can take one round. Only the rest goes to pockets.
  const inv=dress('rig-canvas'),a=makeItem('545-ap',{n:59,fir:true}),b=makeItem('545-ap',{n:5, fir:true});
  assert(stowLoot(inv,a));assert(stowLoot(inv,makeItem('g-frag')));
  assert(stowLoot(inv,b));
  assert.equal(a.n,60);assert(a.fir);
  assert.equal(b.n,4);assert.equal(locate({inv},b.uid).root,'pockets');
}

const raid=createRaid('checkpoint',31,{populate:false}),inv=dress();
const p=joinRaid(raid,{id:1,send(){}},'Keeper',{inv});
const act=(op,args)=>{
  const result=raidAsk(raid,p.conn,{op,...args});
  for(let i=0;i<60&&p.action?.kind==='transfer';i++)tickRaid(raid);
  return result;
};
const {x,y,z}=p.actor;
const med=makeItem('med-bandage');
raid.ground.set('loose',{id:'loose',x,y,z,item:med});
assert.equal(act('search',{id:'loose'}),null);
assert.equal(locate({inv},med.uid).root,'pockets');
const target=dress(null),bag=target.equip.backpack;
const body={id:'body',corpse:98,x,y,z,name:'Body',grid:layOut(target),known:new Map()};
raid.ground.set(body.id,body);
p.open=body.id;
const shirt=body.grid.parts.pockets;
const send=(it,bagUid=bag.uid)=>act('move',{uid:it.uid,to:{c:'loot',bagUid}});
const own=makeItem('l-tape',{fir:true});
assert(addToGrid(inv.bag,own));
body.known.set(p.actor.id,RAID.FRISK.length-1);
assert.match(send(own),/searching/);
assert(!shirt.items.length && !bag.pack);
body.known.set(p.actor.id,RAID.FRISK.length);
assert.match(send(own,'stale'),/changed/);
assert.equal(send(own),null);
assert.equal(bag.pack.items[0].item.uid,own.uid);
assert(!shirt.items.length);
assert.equal(act('take',{uid:own.uid}),null);
assert.equal(locate({inv},own.uid).root,'bag');
assert.equal(send(med),null);
assert.equal(bag.pack.items[0].item.uid,med.uid);
fill(bag.pack);
const before=structuredClone(inv);
assert.match(send(own),/backpack is full/);
assert.deepEqual(inv,before);
assert(!shirt.items.length);
body.grid.parts.backpack.items.length=0;
assert.match(send(own),/No backpack/);
assert.deepEqual(inv,before);
assert.equal(act('move',{uid:own.uid,to:{c:'loot:pockets',x:0,y:0}}),null);
assert.equal(shirt.items[0].item.uid,own.uid);
assert.equal(act('take',{uid:own.uid}),null);
const crate={id:'crate',name:'Crate',x,y,z,grid:makeInvGrid(3,3)};
raid.ground.set(crate.id,crate);
p.open=crate.id;
assert.equal(act('move',{uid:own.uid,to:{c:'loot'}}),null);
assert.equal(crate.grid.items[0].item.uid,own.uid);
console.log('Raid storage priorities, overflow, unloading, frisking and two-way backpack transfers passed.');
