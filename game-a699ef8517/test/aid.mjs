import assert from 'node:assert/strict';
import { SIM } from '../shared/tuning.js';
import { makeItem } from '../shared/items/registry.js';
import { makeInventory,makeInvGrid,addToGrid,locate } from '../shared/items/inventory.js';
import { createRaid,joinRaid,raidAsk } from '../server/raid.js';
import { sendRally } from '../server/rally.js';
import { shareCount } from '../shared/items/aid.js';

const r=createRaid('checkpoint',1647,{events:true});
function add(id,squad){
  const inv=makeInventory();
  inv.equip.primary=makeItem('carbine-line');
  inv.pockets=makeInvGrid(5,3);
  inv.secure=makeInvGrid(2,2);
  if(id===1){
    for(const it of [makeItem('545-standard',{n:37}),makeItem('med-bandage',{left:1}),makeItem('9mm-ball',{n:8})])
      assert(addToGrid(inv.pockets,it));
    addToGrid(inv.secure,makeItem('med-bandage'));
  }
  return joinRaid(r,{id,log:[],send(m){this.log.push(m);}},'Runner '+id,{squad,inv});
}
const from=add(1,'one'),to=add(2,'one'),third=add(3,'two');
const [ammo,med,wrong]=from.inv.pockets.items.map(e=>e.item);
const request=kind=>raidAsk(r,to.conn,{op:'supplyCall',need:kind});
const pass=(item,n,number=to.supply?.number,sender=from)=>raidAsk(r,sender.conn,{op:'passSupply',id:to.actor.id,uid:item.uid,request:number,count:n});
const close=()=>Object.assign(to.actor,{x:from.actor.x,y:from.actor.y,z:from.actor.z});
close();
assert(pass(ammo,20));
const weapon=to.actor.weapon;
to.actor.weapon=null;
assert.match(request('ammo'),/Hold a gun/);
assert(!to.supply);
to.actor.weapon=weapon;
assert.equal(request('ammo'),null);
const seq=to.supply.number;
assert.equal(shareCount(locate(from,ammo.uid),to.supply),20);
sendRally(r,from);sendRally(r,third);
assert.equal(from.conn.log.at(-1).rally[1].supply.number,seq);
assert.deepEqual(third.conn.log.at(-1).rally,[]);
assert(pass(med,1));assert(pass(wrong,8));assert(pass(ammo,37));assert(pass(ammo,20,seq,third));
to.actor.x+=6;assert(pass(ammo,20));close();
to.actor.z++;assert(pass(ammo,20));close();
to.action={kind:'eat'};assert(pass(ammo,20));to.action=null;
to.inv.pockets=makeInvGrid(1,1);
const almost=makeItem(ammo.id,{n:59});addToGrid(to.inv.pockets,almost);
assert(pass(ammo,20));assert.equal(almost.n,59);assert.equal(ammo.n,37);
assert.equal(to.inv.secure.items.length,0);assert.equal(to.supply.number,seq);
to.inv.pockets=makeInvGrid(3,2);
assert.equal(pass(ammo,20),null);assert.equal(ammo.n,17);
const gift=to.inv.pockets.items[0].item;
assert.notEqual(gift.uid,ammo.uid);assert.equal(gift.n,20);assert.equal(gift.fir,ammo.fir);
assert.equal(to.stats.looted,0);assert.equal(from.stats.looted,0);
assert(pass(ammo,17,seq));
r.world.tick+=9*SIM.HZ;assert.equal(request('ammo'),null);
assert(pass(ammo,17,seq));assert.equal(pass(ammo,17),null);
assert.equal(gift.n,37);assert(!locate(from,ammo.uid));
r.world.tick+=9*SIM.HZ;assert.equal(request('meds'),null);
assert(pass(from.inv.secure.items[0].item,1));
assert.equal(pass(med,1),null);assert(!locate(from,med.uid));
assert.equal(locate(to,med.uid).item.left,1);assert.equal(to.stats.looted,0);
const extra=makeItem('med-bandage',{fir:true});addToGrid(from.inv.pockets,extra);
r.world.tick+=9*SIM.HZ;request('meds');request('cancel');assert(pass(extra,1));
r.world.tick+=9*SIM.HZ;request('meds');r.world.tick+=60*SIM.HZ;assert(pass(extra,1));
request('meds');assert.equal(pass(extra,1),null);
assert(locate(to,extra.uid).item.fir);assert(to.stats.looted>0);
console.log('Handoffs passed · squad privacy, range, inventory, replay, medical uses, ammo counts, cancellation, expiry and loot credit.');
