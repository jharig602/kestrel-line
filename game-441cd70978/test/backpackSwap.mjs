import assert from 'node:assert/strict';
import {ITEMS,makeItem,itemDef} from '../shared/items/registry.js';
import {addToGrid,canPlace,everyItem,layOut,locate,makeInventory,makeInvGrid,moveItem,stow} from '../shared/items/inventory.js';
import {createRaid,joinRaid,raidAsk,tickRaid} from '../server/raid.js';
import {RAID} from '../shared/tuning.js';
import {S2C} from '../shared/net/protocol.js';

const equip={c:'equip',slot:'backpack'};
function worn(id='bag-day'){
  const inv=makeInventory();
  assert(stow({inv},makeItem(id)));
  return inv;
}
function put(g,id,opts={}){
  const it=makeItem(id,opts);
  assert(addToGrid(g,it),id);
  return it;
}
function valid(g){
  for(const {item,x,y,r} of g.items)assert(canPlace(g,item,x,y,r,item.uid),item.id);
}
function swap(ctx,bag){
  return moveItem(ctx,bag.uid,equip);
}
const ids=ctx=>[...everyItem(ctx)].map(it=>it.uid).sort();

// Empty and occupied bags, every combination of the original and expansion sizes.
const bags=Object.keys(ITEMS).filter(k=>ITEMS[k].type==='backpack');
for(const a of bags)for(const b of bags){
  const inv=worn(a),old=inv.equip.backpack,ctx={inv,stash:makeInvGrid(10,10)};
  const rifle=put(inv.bag,'smg-rattle',{fir:true,mag:9});
  rifle.fouling=39;
  const backup=structuredClone(rifle);
  const incoming=put(ctx.stash,b,{fir:true});
  incoming.pack=makeInvGrid(...itemDef(b).grid);
  const water=put(incoming.pack,'l-water');
  const before=ids(ctx);
  assert.equal(swap(ctx,incoming),null,a+' to '+b);
  assert.equal(inv.equip.backpack.uid,incoming.uid);
  assert.equal(locate(ctx,water.uid).root,'bag');
  assert.deepEqual(locate(ctx,rifle.uid).item,backup);
  assert.equal(locate(ctx,old.uid).root,'stash');
  assert(!old.pack && !incoming.pack);
  assert.deepEqual(ids(ctx),before);
  valid(inv.bag);valid(ctx.stash);
}
// Rotating cargo is enough even when there is no horizontal space.
{
  const inv=worn(),ctx={inv,stash:makeInvGrid(9,9)};
  const rifle=put(inv.bag,'rifle-kestrel'),target=put(ctx.stash,'bag-quiver');
  assert.equal(swap(ctx,target),null);
  assert.equal(locate(ctx,rifle.uid).entry.r,1);
  valid(inv.bag);
}
// A blocked centre cell requires rearranging what is already inside the smaller pack.
{
  const inv=worn(),ctx={inv,stash:makeInvGrid(9,9)};
  put(inv.bag,'smg-cutter');
  const dest=put(ctx.stash,'bag-ticket');
  dest.pack=makeInvGrid(3,3);
  dest.pack.items.push({x:1,y:1,r:0,item:makeItem('l-water')});
  assert.equal(swap(ctx,dest),null);
  valid(inv.bag);
  assert.equal(inv.bag.items.length,2);
}
// Forced stack consolidation never mixes raid stamps. An impossible transfer
// (including a failed stack trial) leaves both bags byte-for-byte untouched.
for(const same of [false,true]){
  const inv=worn(),ctx={inv,stash:makeInvGrid(9,9)},old=inv.equip.backpack;
  put(inv.bag,'545-ap',{n:30,fir:true});
  const dest=put(ctx.stash,'bag-ticket');
  dest.pack=makeInvGrid(3,3);
  put(dest.pack,'545-ap',{n:30,fir:same});
  for(let k=0;k<8;k++)put(dest.pack,'l-water');
  const before=structuredClone(ctx);
  const err=swap(ctx,dest);
  if(same){
    assert.equal(err,null);
    const ammo=inv.bag.items.find(e=>e.item.id==='545-ap').item;
    assert.equal(ammo.n,60);assert(ammo.fir);
  }else{
    assert.match(err,/cancelled/);assert.deepEqual(ctx,before);
    assert.equal(moveItem(ctx,dest.uid,{...equip,leaveContents:true}),null);
    assert.equal(old.pack.items[0].item.n,30);assert(old.pack.items[0].item.fir);
    assert.equal(inv.bag.items.length,9);
  }
}
// No return slot for the old pack, even though its cargo fits.
{
  const inv=worn('bag-portage'),ctx={inv,loot:makeInvGrid(2,2)};
  put(inv.bag,'l-water');
  const dest=put(ctx.loot,'bag-ticket'),before=structuredClone(ctx);
  assert.match(swap(ctx,dest),/old backpack/);assert.deepEqual(ctx,before);
}
// A bag carried inside the original one can swap if the empty original also fits.
{
  const inv=worn('bag-day'),ctx={inv},old=inv.equip.backpack;
  const spare=put(inv.bag,'bag-line'),water=put(inv.bag,'l-water');
  const before=ids(ctx);assert.equal(swap(ctx,spare),null);
  assert.equal(locate(ctx,old.uid).root,'bag');assert(!old.pack);
  assert.equal(locate(ctx,water.uid).root,'bag');assert.deepEqual(ids(ctx),before);
  valid(inv.bag);
}
// The host updates both browsers searching a body. A stale second take cannot
// touch the first player's inventory.
{
  const raid=createRaid('checkpoint',731,{populate:false});
  const players=[1,2].map(id=>{
    const conn={id,sent:[],send(m){this.sent.push(structuredClone(m))}};
    return joinRaid(raid,conn,'Squad'+id,{inv:worn()});
  });
  const [p,q]=players,{x,y,z}=p.actor;
  put(q.inv.bag,'l-tape');put(q.inv.bag,'l-water');
  Object.assign(q.actor,{x,y,z});
  const other=worn('bag-line'),incoming=other.equip.backpack,old=p.inv.equip.backpack;
  const own=put(p.inv.bag,'l-water',{fir:true}),found=put(other.bag,'l-tape',{fir:true});
  const box={id:'body',x,y,z,corpse:99,name:'Body',grid:layOut(other),known:new Map()};
  raid.ground.set(box.id,box);
  for(const member of players){member.open=box.id;box.known.set(member.actor.id,RAID.FRISK.length);}
  const request={op:'move',uid:incoming.uid,to:equip};
  assert.equal(raidAsk(raid,p.conn,request),null);
  const step=()=>{for(let n=0;n<300&&p.action;n++)tickRaid(raid);};
  assert.equal(p.action.kind,'backpack');
  assert.equal(p.action.time,1.75);
  assert.equal(p.inv.equip.backpack,old);
  assert(raidAsk(raid,p.conn,{op:'drop',uid:own.uid}));
  assert.equal(raidAsk(raid,p.conn,{op:'cancel'}),null);
  assert.equal(p.inv.equip.backpack,old);
  assert.equal(raidAsk(raid,p.conn,request),null);
  const peek=box.grid.parts.backpack.items[0].item;
  put(peek.pack,'l-water');
  step();
  assert.equal(p.inv.equip.backpack,old);
  assert(p.conn.sent.some(m=>m.text?.includes('contents changed')));
  assert.equal(raidAsk(raid,p.conn,request),null);
  assert.equal(raidAsk(raid,q.conn,request),null);
  step();
  assert.equal(p.inv.equip.backpack.uid,incoming.uid);
  for(let i=0;i<60&&q.action;i++)tickRaid(raid);
  assert(!q.action);
  assert.notEqual(q.inv.equip.backpack.uid,incoming.uid);
  for(const member of players){
    const msg=member.conn.sent.filter(m=>m.t===S2C.OPENED).at(-1);
    const left=msg.grid.parts.backpack.items[0].item;
    assert.equal(left.uid,old.uid);assert(!left.pack);
  }
  for(const it of [own,found])assert.equal(locate(p,it.uid).root,'bag');
  const before=structuredClone(p.inv);
  assert(raidAsk(raid,q.conn,request));assert.deepEqual(p.inv,before);
}
console.log(bags.length**2,'pack pairs, tight fits, recovery, nesting and simultaneous looting passed.');
