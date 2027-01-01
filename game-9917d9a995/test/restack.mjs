import assert from 'node:assert/strict';
import {createRaid,joinRaid,tickRaid,raidAsk} from '../server/raid.js';
import {makeItem} from '../shared/items/registry.js';
import {makeInventory,makeInvGrid,moveItem,sizeOf,stackable,addToGrid,locate,topUp,partsFound} from '../shared/items/inventory.js';
import {ACTION} from '../shared/tuning.js';

// Direct stacking is instant at home. Only the mixed destination loses the
// checkmark, even when the remaining rounds are eligible for a quest.
for (const sourceFound of [true, false]) for (const destFound of [true, false]) {
  const stash = makeInvGrid(2, 1), ctx = { inv: makeInventory(), stash };
  const src = makeItem('300-ball', { n: 10, fir: sourceFound });
  const dst = makeItem('300-ball', { n: 56, fir: destFound });
  stash.items.push({ item: src, x: 0, y: 0, r: 0 }, { item: dst, x: 1, y: 0, r: 0 });
  const to = { c: 'stash', x: 1, y: 0 };
  assert.equal(moveItem(ctx, src.uid, to, 2), null);
  assert.equal(dst.fir, sourceFound && destFound);
  assert.equal(dst.n, 58);
  assert.equal(moveItem(ctx, src.uid, to), null);
  assert.equal(dst.fir, sourceFound && destFound);
  assert.equal(src.fir, sourceFound);
  assert.equal(src.n, 6);
  assert.equal(dst.n, 60);
  assert.equal(partsFound(ctx, src.id), (src.fir ? 6 : 0) + (dst.fir ? 60 : 0));
  assert.match(moveItem(ctx, src.uid, to), /full/);
  assert.equal(src.fir, sourceFound);
}

{
  const ctx = { inv: makeInventory(), stash: makeInvGrid(2, 1) };
  const found = makeItem('12g-buck', { n: 12, fir: true });
  const bought = makeItem(found.id, { n: 6 });
  assert(addToGrid(ctx.stash, found) && addToGrid(ctx.stash, bought));
  assert.equal(ctx.stash.items.length, 2, 'automatic placement keeps separate origins');
  assert(!stackable(found, makeItem('12g-slug')));
  assert(!stackable(makeItem('cash', { fir: true }), makeItem('cash')));
  assert.equal(moveItem(ctx, bought.uid, { c: 'stash', x: 0, y: 0 }), null);
  assert.equal(locate(ctx, bought.uid), null);
  assert.equal(found.n, 18);
  assert.equal(found.fir, false);
  const carried = makeItem(found.id, { n: 19, fir: true });
  assert(addToGrid(ctx.inv.pockets, carried));
  assert.equal(topUp(ctx, carried.uid), null);
  assert.equal(carried.n, 20);
  assert.equal(carried.fir, false);
  assert.equal(found.n, 17);
}

const raid=createRaid('checkpoint',731,{populate:false}),conn={id:1,send(){}};
const inv=makeInventory(),p=joinRaid(raid,conn,'Hunter',{inv});
const ask=(op,m={})=>raidAsk(raid,conn,{op,...m});
const ticks=n=>{for(let i=0;i<n;i++)tickRaid(raid);};
const pos=(({x,y,z})=>({x,y,z}))(p.actor);
const gun=makeItem('smg-kite');
assert.deepEqual(sizeOf(gun),[3,2]);
raid.ground.set('test',{...pos,id:'test',item:gun});
inv.equip.primary=makeItem('carbine-rook');
inv.equip.secondary=makeItem('carbine-talus');
inv.pockets=makeInvGrid(2,2);
assert.match(ask('search',{id:'test'}),/3×2/);
assert.equal(raid.ground.get('test').item,gun);
const pile=(grid,x,n)=>{
 const item=makeItem('300-ball',{n});grid.items.push({x,y:0,r:0,item});return item;
};
const src=pile(inv.pockets,0,10), dst=pile(inv.pockets,1,55);
const to={c:'pockets',x:1,y:0};
const merge=(item,to,n)=>ask('move',{uid:item.uid,to,n});
dst.fir = true;
assert.equal(merge(src,to),null);
ticks(8); ask('cancel');
assert.equal(dst.fir, true);
assert.equal(dst.n, 55);
assert.equal(merge(src,to),null);
assert.equal(ACTION.ROUND,.30);
assert.equal(p.action.time,5*ACTION.ROUND);
ticks(8); assert.equal(dst.n,55);
ticks(1); assert.equal(dst.n,56); assert.equal(dst.fir,false);
ask('cancel');ticks(15);assert.equal(src.n,9);
assert.equal(merge(src,to,2),null);ticks(20);assert.equal(dst.n,58);
assert.equal(moveItem({inv},src.uid,to),null);assert.equal(dst.n,60);assert.equal(src.n,5);
assert.match(merge(src,to),/full/);
const box={...pos,id:'locker',grid:makeInvGrid(3,3),name:'Locker',seenBy:new Set([p.actor.id])};
raid.containers.set(box.id,box);
const ext=pile(box.grid,0,5), dest={c:'loot',x:0,y:0};
assert.equal(ask('search',{id:box.id}),null);
src.fir = true;
assert.equal(merge(src,dest),null);ticks(10);assert.equal(ext.n,6);
assert.equal(ext.fir,false);assert.equal(src.fir,true);
ask('close');ticks(30);assert.equal(ext.n,6);assert.equal(src.n,4);
ask('search',{id:box.id});
assert.equal(merge(ext,{c:'pockets',x:0,y:0}),null);
inv.pockets.items[0].item=makeItem('300-ball',{n:1});ticks(12);
assert.equal(ext.n,6); assert(!p.action);
const w=inv.equip.primary;
assert.equal(ask('unload',{uid:w.uid}),null);
const n=w.mag;ticks(8);assert.equal(w.mag,n);ticks(1);assert.equal(w.mag,n-1);
ask('cancel');assert(ask('load',{uid:w.uid,ammo:w.ammoId}),'not into the magazine in the gun');
const seat=w.magazine.uid;assert.equal(ask('eject',{uid:w.uid}),null);ticks(30);
const out=()=>locate({inv},seat).item;assert.equal(out().mag,n-1);
assert.equal(ask('load',{uid:seat,ammo:w.ammoId}),null);
ticks(8);assert.equal(out().mag,n-1);ticks(2);assert.equal(out().mag,n);
console.log('Ground dimensions, interrupted transfers, loot identity, home stacking and in-raid Gunsmith passed.');
