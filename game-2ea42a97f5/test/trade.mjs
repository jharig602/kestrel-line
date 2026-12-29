import assert from 'node:assert/strict';
import { hello, ask, goodbye } from '../server/session.js';
import { useStore, loadProfile } from '../server/profiles.js';
import { S2C } from '../shared/net/protocol.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid, locate, makeInvGrid } from '../shared/items/inventory.js';
import { bestOffer } from '../shared/data/traders.js';
import { mailQuote } from '../shared/data/haul.js';
const files=new Map();
let fail;
const store={read:k=>files.get(k)??null,write(k,v){
  if(fail===k){fail=null;throw Error('write failed');}
  files.set(k,v);
}};
useStore(store);
function login(name,token){
  const c={id:name,guest:name!=='Host',flushes:0,flushSave(){this.flushes++;},close(){},send(m){
    if(m.t===S2C.SQUAD)this.sq=structuredClone(m);
    if(m.t===S2C.PROFILE)this.view=structuredClone(m.p);
    if(m.t===S2C.ANSWER)this.reply=m;
  }};
  hello(c,{name,token});return c;
}
function call(c,op,args={}) {
  c.reply=null;
  ask(c,{i:1,op,...args});
  return c.reply.err;
}
const a=login('Host'),b=login('Guest'),c=login('Guest2');
assert(!call(a,'squad',{do:'make'}));
const code=a.sq.code;
assert(!call(b,'squad',{do:'join',code}));
const seat=a.sq.members[1].seat;
const gun=makeItem('smg-cutter',{mag:11,condition:.6,fir:true,mods:{optic:makeItem('mod-reflex',{fir:true})}});
const p=a.profile;
p.stash=makeInvGrid(10,20);
assert(addToGrid(p.stash,gun));
p.insured.push(gun.uid);
const send={code,seat,note:'For the next raid',uid:gun.uid,quantity:1};
for(const patch of [{code:'oops'},{seat:a.sq.members[0].seat},{quantity:3},{note:'x'.repeat(161)}])
  assert(call(a,'teamMail',{...send,...patch}));
assert(call(c,'teamMail',{code,seat,note:'Hi'}));
for(const who of [a,b]){
  who.raid={};assert(call(a,'teamMail',send));who.raid=null;
}
const full=makeItem('rig-canvas');
full.pack={w:1,h:1,items:[{item:makeItem('l-tape'),x:0,y:0}]};
assert(addToGrid(p.stash,full));
assert(call(a,'teamMail',{...send,uid:full.uid}));
fail='profiles/'+b.profile.id+'.json';
assert(call(a,'teamMail',send));
assert(locate(p,gun.uid));
assert(!b.profile.returns.length);
assert(!call(a,'teamMail',send));
assert(!p.insured.includes(gun.uid));
assert(!locate(p,gun.uid));
assert(call(a,'teamMail',send));
assert.equal(b.flushes,1);
assert(!JSON.stringify(b.view).includes(p.id));
assert.match(b.view.mail.at(-1),/For the next raid/);
const gift=b.view.returns.at(-1).items[0];
assert(!gift.fir && !gift.mods.optic.fir && !gift.magazine.fir);
assert(gift.uid!==gun.uid && gift.mag===11);
assert(!call(b,'teamMail',{code,seat:a.sq.members[0].seat,note:'Thanks!'}));
assert.match(a.view.mail.at(-1),/Thanks!/);
assert(!call(b,'squad',{do:'leave'}));
assert(!call(c,'squad',{do:'join',code}));
assert(call(a,'teamMail',{code,seat,note:'stale seat'}));
goodbye(c);goodbye(b);goodbye(a);
useStore(store);
assert(!locate(loadProfile(p.id),gun.uid));
let buyer=login('Guest',b.profile.id);
assert(!call(buyer,'collect',{uid:gift.uid,action:'fit'}));
const original=structuredClone(locate(buyer.profile,gift.uid).item);
const offer=bestOffer(buyer.profile,original), before=buyer.profile.money;
const spent=buyer.profile.traders[offer.trader.id].spent;
assert(!call(buyer,'sellBest',{uid:gift.uid,quoted:offer.price}));
assert.equal(buyer.view.buybackCount,1);
goodbye(buyer);useStore(store);buyer=login('Guest',b.profile.id);
assert(!call(buyer,'sales'));
const receipt=buyer.reply.data.sales[0];
const q=buyer.profile, buy={id:receipt.id,quoted:offer.price};
assert.equal(receipt.price,offer.price);
assert(call(buyer,'buyBack',{...buy,quoted:1}));
const grid=q.stash;
q.stash=makeInvGrid(1,1);
assert(call(buyer,'buyBack',buy));
q.stash=grid;
assert.equal(q.money,before+offer.price);
q.money=0;assert(call(buyer,'buyBack',buy));
q.money=before+offer.price;
assert(!call(buyer,'buyBack',buy));
assert(call(buyer,'buyBack',buy));
assert.equal(q.money,before);
assert.equal(q.traders[offer.trader.id].spent,spent);
assert.deepEqual(locate(q,gift.uid).item,original);
const items=[makeItem('l-tape'),makeItem('l-rusks')];
q.haul=[items[0]];q.returns=[{from:'Marchetti',at:0,items:[items[1]]}];
const prices=items.map((it,i)=>mailQuote(q,it,i===0).price);
assert(!call(buyer,'sellMail',{action:'sell',ids:items.map(it=>it.uid),quoted:prices[0]+prices[1]}));
assert.equal(q.buyback.length,2);
assert(!call(buyer,'buyBack',{id:q.buyback[1].id,quoted:prices[1]}));
assert.equal(q.money,before+prices[0]);
assert.equal(q.buyback[0].item.uid,items[0].uid);
console.log('Squad mail, failed saves, handoff, exact buybacks, reloads and partial bulk recovery passed.');
