import assert from 'node:assert/strict';
import { hello, ask, goodbye } from '../server/session.js';
import { newProfile, saveProfile, loadProfile, useStore, randomHex } from '../server/profiles.js';
import { makeGuests } from '../server/guests.js';
import { tickMarket, loadMarket, fleaList, saveMarket } from '../server/economy.js';
import { addToGrid, locate, makeInvGrid } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { levelXp, FLEA_LEVEL } from '../shared/data/traders.js';
import { S2C } from '../shared/net/protocol.js';

const disk = new Map(), hostDisk = new Map();
const home = { read:k=>disk.get(k)??null, write:(k,v)=>disk.set(k,v) };
useStore(home);
const person = newProfile('Raven'), file = 'profiles/'+person.id+'.json';
function stash(p,id='l-tape') {
  const item = makeItem(id,{fir:true});
  assert(addToGrid(p.stash,item));
  return item.uid;
}
const sale = stash(person), keep = stash(person), cancel = stash(person), expire = stash(person);
person.xp = levelXp(FLEA_LEVEL);
saveProfile(person);
const saved = () => JSON.parse(disk.get(file));
const alias = randomHex(16);
const visitors = makeGuests(hostDisk,()=>{},(id,k,v)=>{
  assert.equal(id,alias);
  disk.set(k.replace(alias,person.id),v.replaceAll(alias,person.id));
});
useStore(visitors.store);
function login(name,token) {
  const c = { id:name, local:true, guest:token===alias, changes:0, close(){},
    flushSave(){if(this.guest) visitors.flush(alias);},
    send(m) {
      if(m.t===S2C.FLEA_CHANGED) this.changes++;
      if(m.t===S2C.PROFILE) this.view=structuredClone(m.p);
      if(m.t===S2C.ANSWER) this.reply=structuredClone(m);
    } };
  hello(c,{name,token});
  return c;
}
function visit(){
  assert.equal(visitors.admit(alias,[...disk].map(([k,v])=>[k.replace(person.id,alias),v.replaceAll(person.id,alias)])),null);
  return login('Guest',alias);
}
function call(c,op,args={},failure=null){
  c.reply=null;
  ask(c,{op,i:1,...args});
  assert(c.reply);
  if(failure) assert.match(c.reply.err,failure);
  else assert(!c.reply.err,c.reply.err);
  return c.reply.data;
}
const offers=c=>call(c,'flea').offers.filter(o=>o.player);
const buy=(c,id,err)=>call(c,'fleaBuy',{id},err);
const list=(c,uid,price,err)=>call(c,'fleaList',{uid,price},err);
const a=login('Host'), friend=login('Second guest');
let b=visit();
const initial=b.profile.money;
list(b,sale,2000);
assert(a.changes>0);
assert.equal(saved().money,initial-120);
assert(!locate(saved(),sale));
const [o]=offers(a);
assert(o && !o.mine && o.who==='Raven' && offers(b)[0].mine);
for(const key of [alias,person.id,a.profile.id]) assert(!JSON.stringify(o).includes(key));
assert(!hostDisk.get('market.json').includes(alias));
buy(a,o.id,/level/i);
a.profile.xp=friend.profile.xp=person.xp;
const original=a.profile.stash;
a.profile.stash=makeInvGrid(0,0);
buy(a,o.id,/room/);
a.profile.stash=original;
const start=a.profile.money;
buy(a,o.id);
assert.equal(a.profile.logistics.history[0].price,2000);assert.equal(b.profile.logistics.history[0].side,'Sold');
buy(friend,o.id,/first/);
assert.equal(a.profile.money,start-2000);
assert(!a.profile.stash.items.at(-1).item.fir);
assert.equal(saved().money,initial+1880);
assert.equal(b.view.money,saved().money);
assert.match(b.view.mail.at(-1),/2,000 mk/);
assert.equal(saved().fleaOffers.length,0);
list(a,stash(a.profile),1500);
buy(b,offers(b)[0].id);
assert.equal(saved().money,initial+380);
list(b,cancel,500);
buy(b,offers(b)[0].id);
assert.equal(saved().returns.at(-1).items[0].uid,cancel);
list(b,keep,30000);
const [old]=offers(a), before=saved();
goodbye(b); visitors.flush(alias);
assert.equal(offers(a).length,0);
buy(a,old.id,/first/);
b=visit();
assert.equal(offers(b).length,1);
assert.notEqual(offers(b)[0].id,old.id);
assert.equal(b.profile.money,before.money);
assert.equal(b.profile.fleaOffers[0].until,before.fleaOffers[0].until);
list(b,expire,30000);
goodbye(b);visitors.flush(alias);goodbye(friend);goodbye(a);
assert(!JSON.stringify([...hostDisk]).includes(alias));
useStore(home);
loadMarket();
const back=login('Home',person.id);
assert.equal(offers(back).length,2);
assert(offers(back).every(row=>row.mine));
buy(back,offers(back).find(row=>row.item.uid===keep).id);
assert.equal(saved().returns.at(-1).items[0].uid,keep);
tickMarket(Date.now()+37e5,()=>.8,loadProfile);
assert.equal(saved().returns.at(-1).items[0].uid,expire);
assert.equal(saved().fleaOffers.length,0);
goodbye(back);
// v1.28 home listings move once without another fee.
const previous=newProfile('Old board');
previous.xp=person.xp;
assert.equal(fleaList(previous,stash(previous),25000),null);
saveProfile(previous);saveMarket();
const next=login('Old board',previous.id);
assert.equal(offers(next).length,1);
assert.equal(next.profile.money,45000-1500);
assert(!disk.get('market.json').includes(previous.id));
goodbye(next);
console.log('Guest listings, sales in both directions, payout sync, stale buys, reconnect, home, expiry and legacy migration passed.');
