import assert from 'node:assert/strict';
import {supply,wearEffect} from '../shared/items/lineSupply.js';
import {ITEMS,itemDef,makeItem,valueOf} from '../shared/items/registry.js';
import {countCarried,makeInvGrid,makeInventory,moveItem,addToGrid,stow,allowedIn,layOut} from '../shared/items/inventory.js';
import {TRADERS} from '../shared/data/traders.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {inZone} from '../shared/world/floors.js';
import {approach} from '../shared/world/evidenceSites.js';
import {navFor} from '../shared/world/nav.js';
import {newProfile,mend,useStore} from '../server/profiles.js';
import {unlockReserve,reserveAt,districtFind} from '../server/reserves.js';
import {reclaim} from '../server/economy.js';
import {joinRaid,createRaid,tickRaid,raidAsk} from '../server/raid.js';
import {buyClothes} from '../server/tailor.js';
import {S2C} from '../shared/net/protocol.js';
import {footstepLoudness} from '../shared/sim/sound.js';
useStore({read(){},write(){}});
const by=t=>supply.filter(d=>d.type===t);
assert.equal(supply.length,320);
assert.equal(new Set(supply.map(d=>d.id)).size,320);
for(const [t,n] of Object.entries({key:45,wearable:25,med:20,case:12,mod:52,utility:8,grenade:10,drone:2,loot:146}))assert.equal(by(t).length,n);
const test=newProfile('Trial');
test.stash=makeInvGrid(20,90);
for(const d of supply){
  assert.equal(Object.values(ITEMS).filter(a=>a.name===d.name).length,1,d.id);
  const item=makeItem(d.id);
  assert(addToGrid(test.stash,item),d.id);
  assert.equal(valueOf(item),d.price,d.id);
  const n=TRADERS.flatMap(t=>t.stock).filter(row=>row.includes(d.id)).length;
  assert.equal(n,d.type==='loot'?0:1,d.id);
  if(d.type==='case'){
    assert(!allowedIn('secure',item));
    for(const t of d.takes)assert(Object.values(ITEMS).some(a=>(a.type===t||a.tag===t)&&allowedIn('pack:'+item.uid,makeItem(a.id),item)),d.id+' '+t);
  }
  if(d.exchange){
    const p={stash:makeInvGrid(4,4)};
    assert(addToGrid(p.stash,item));
    assert.equal(reclaim(p,item.uid),null);
    assert.equal(p.stash.items[0].item.id,d.exchange);
    assert(!p.stash.items[0].item.fir);
    assert(reclaim(p,item.uid));
  }
}
const restored=structuredClone(test);
mend(restored);
assert.deepEqual(restored.stash.items.map(e=>e.item.id),test.stash.items.map(e=>e.item.id));
const worn={inv:makeInventory(),stash:makeInvGrid(6,4)};
for(const d of by('wearable')){
 const it=makeItem(d.id);
 assert(addToGrid(worn.stash,it));
 assert(moveItem(worn,it.uid,{c:'equip',slot:'primary'}));
 assert.equal(moveItem(worn,it.uid,{c:'equip',slot:d.slot}),null,d.id);
 assert.equal(wearEffect(worn.inv.equip,d.slot,d.kind),d.effect/100);
 assert.equal(layOut(worn.inv).parts[d.slot].items[0].item.uid,it.uid);
 assert.equal(moveItem(worn,it.uid,{c:'pockets'}),null);
 worn.inv.pockets.items=[];
}
const inv=makeInventory();
assert(stow({inv},makeItem('wear-needle-soles')));
assert(footstepLoudness({inv})<footstepLoudness({}));
const mask=makeItem('helm-warden');
assert(stow({inv},mask));
assert(stow({inv},makeItem('wear-starling-array')));
assert(!inv.equip.eyes);
const late=newProfile('Courier');
late.xp=1e7;late.money=3e6;late.wardrobe.owned.push('coat-parka');
assert(buyClothes(late,'secure-archive'));
late.wardrobe.owned.push('secure-postmaster');
assert.equal(buyClothes(late,'secure-archive'),null);
assert.deepEqual([late.inv.secure.w,late.inv.secure.h],[4,4]);
const seen=new Set(),relics=new Set();
for(const mapId of mapIds()){
 const map=loadMap(mapId);
 const keys=by('key').filter(k=>k.map===mapId);
 assert.equal(keys.length,5);
 for(const k of keys){
   const c=map.containers.find(c=>c.id===k.anchor);
   assert.equal(reserveAt(mapId,c),k);
   assert(map.zones.some(z=>z.name===k.room&&inZone(z,c)));
   assert(approach(map,navFor(map),c));
   const inv=makeInventory(),ring=makeItem('keyring');
   assert(addToGrid(inv.pockets,ring));
   const box={...c,grid:makeInvGrid(5,3)};
   assert(unlockReserve({mapId,seed:7},box,inv));
   const token=makeItem(k.id,{left:1});
   assert(stow({inv},token));
   assert.equal(ring.keys[0],token);
   assert.equal(unlockReserve({mapId,seed:7},box,inv),null);
   assert.equal(countCarried(inv,k.id),0);
   assert(box.grid.items.length && box.grid.items.every(e=>e.item.fir && e.y>=3));
   assert(unlockReserve({mapId,seed:7},box,inv));
   for(let seed=1;seed<=250;seed++){
     const fresh={...c,grid:makeInvGrid(4,3)};
     ring.keys=[makeItem(k.id)];
     assert.equal(unlockReserve({mapId,seed},fresh,inv),null);
     for(const {item} of fresh.grid.items)if(itemDef(item.id).origin){
       assert.equal(itemDef(item.id).origin,mapId);relics.add(item.id);
     }
   }
 }
 for(let seed=1;seed<=220;seed++)for(const box of map.containers){
   const found=districtFind({map,mapId,seed},box);
   if(found)seen.add(found.id);
 }
}
assert.equal(relics.size,21);
for(const d of supply.filter(x=>x.exchange||x.type==='key'))assert(seen.has(d.id),d.id);

// A second client sees the opened shelf without paying twice. Base loot remains.
const k=by('key')[0],raid=createRaid(k.map,7),box=raid.containers.get(k.anchor);
const pair=[1,2].map(id=>{
 const messages=[],p=joinRaid(raid,{id,send:m=>messages.push(m)},'Tester'+id,{inv:makeInventory()});
 Object.assign(p.actor,approach(raid.map,navFor(raid.map),box));
 assert.equal(raidAsk(raid,p.conn,{op:'search',id:box.id}),null);
 return {messages,p};
});
for(let n=0;n<140;n++)tickRaid(raid);
const [a,b]=pair.map(q=>q.p),old=structuredClone(box.grid.items);
const ask=p=>raidAsk(raid,p.conn,{op:'reserve',id:box.id});
assert(ask(b));
const tok=makeItem(k.id);
assert(addToGrid(a.inv.pockets,tok));
assert.equal(ask(a),null);
assert.equal(tok.left,k.uses-1);
assert(ask(b));
assert.deepEqual(box.grid.items.slice(0,old.length),old);
for(const {messages} of pair){
 const opened=messages.filter(m=>m.t===S2C.OPENED);
 assert.equal(opened[0].reserve,k.id);
 assert.equal(opened.at(-1).reserve,null);
 assert.equal(opened.at(-1).grid.h,box.gh+3);
}
console.log('All 312 definitions, exchanges, equipment and persistence, 40 accessible reserves, all 20 district relics and two-client unlock passed.');
