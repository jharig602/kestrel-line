import assert from 'node:assert/strict';
import { CURRENCIES,purse,rateOf } from '../shared/data/money.js';
import { makeItem,valueOf,weightOf } from '../shared/items/registry.js';
import { makeInventory,makeInvGrid,roomIn,addToGrid,moveItem,stow,unpacked,locate,walletUnits,takeCash,countIn } from '../shared/items/inventory.js';
import { newProfile,saveProfile,loadProfile,useStore } from '../server/profiles.js';
import { sell,fleaList,exchange } from '../server/economy.js';

const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
const p=newProfile('Vault');
p.xp=10000;
p.inv=makeInventory();
p.stash=makeInvGrid(10,10);
const wallet=makeItem('wallet',{fir:true});
assert(addToGrid(p.inv.secure,wallet));
let value=valueOf(wallet),kg=weightOf(wallet);
const amounts={cash:32,usd:287,eur:390,'l-doge':2385,'l-btc':1,'l-eth':1};
assert.equal(roomIn(wallet,makeItem('l-plate')),0);
for(const [id,n] of Object.entries(amounts)){
  const it=makeItem(id,{n,fir:id!=='eur'});
  value+=valueOf(it);
  if(id!=='cash')kg+=weightOf(it);
  assert(addToGrid(p.stash,it));
  assert.equal(moveItem(p,it.uid,{c:'in',uid:wallet.uid}),null);
  assert(!locate(p,it.uid));
}
assert.equal(valueOf(wallet),value);
assert(Math.abs(weightOf(wallet)-kg)<1e-8);
assert.equal([...unpacked(p)].reduce((n,it)=>n+valueOf(it),0),value);
assert.match(sell(p,'vessel',wallet.uid),/wallet/);
assert.equal(moveItem(p,wallet.uid,{c:'stash'}),null);
assert.match(fleaList(p,wallet.uid,5000),/wallet/);
assert.equal(moveItem(p,wallet.uid,{c:'secure'}),null);
saveProfile(p);useStore(store);
const resume=loadProfile(p.id),saved=locate(resume,wallet.uid).item;
assert.equal(walletUnits(saved),Object.values(amounts).reduce((a,b)=>a+b));
for(const {id,n} of purse(resume))assert.equal(n,amounts[id]);
assert.equal(moveItem(resume,saved.uid,{c:'out'}),null);
assert.equal(takeCash([resume.inv.secure]),32);
assert(stow({inv:resume.inv},makeItem('cash',{n:900})));
assert.equal(takeCash([resume.inv.secure]),900);
for(const id of CURRENCIES){
  const original=saved.funds.find(e=>e.item.id===id).item;
  assert.equal(moveItem(resume,saved.uid,{c:'out',id}),null);
  const at=locate(resume,original.uid);
  assert.equal(at.item.fir,id!=='eur');
  assert.equal(at.item.n,amounts[id]);
  assert.equal(moveItem(resume,original.uid,{c:'in',uid:saved.uid}),null);
  const before=resume.money;
  assert.equal(exchange(resume,id),null);
  assert.equal(resume.money,before+Math.round(amounts[id]*rateOf(id)));
  assert(exchange(resume,id));
}
assert.equal(walletUnits(saved),0);
const ctx={inv:makeInventory()};
ctx.inv.pockets=makeInvGrid(1,1);
const nearly=makeItem('wallet',{cash:49998});
assert(addToGrid(ctx.inv.pockets,nearly));
const notes=makeItem('usd',{n:12,fir:true});
assert(!stow(ctx,notes,['pockets']));
assert.equal(notes.n,10);
assert.equal(walletUnits(nearly),50000);
assert.match(moveItem(ctx,nearly.uid,{c:'out',id:'usd'}),/room/);
assert.equal(countIn([ctx.inv.pockets],'usd'),2);
for(const id of CURRENCIES){
  const it=makeItem(id,{fir:true});
  const fresh=makeInventory(),w=makeItem('wallet');
  assert(addToGrid(fresh.pockets,w));
  assert(stow({inv:fresh},it));
  assert.equal(w.funds[0].item.id,id);
}
console.log('Passed all six wallet currencies, partial transfers, pickup, exchange, banking, raid accounting and save reload.');
