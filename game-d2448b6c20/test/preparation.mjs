// A real two-person assembly, with the guest tending their own profile.
import assert from 'node:assert/strict';
import { hello, ask } from '../server/session.js';
import { conditionRows } from '../client/ui/preparation.js';
import { newProfile, saveProfile, useStore } from '../server/profiles.js';
import { tickRaid } from '../server/raid.js';
import { S2C } from '../shared/net/protocol.js';
import { makeItem } from '../shared/items/registry.js';
import { everyItem, addToGrid, carriedWeight, locate } from '../shared/items/inventory.js';

const files=new Map();
useStore({read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)});
let n=0;
function connect(name){
  const p=newProfile(name),sent=[];
  const c={id:++n,sent,send(msg){sent.push(structuredClone(msg));},close(){}};
  hello(c,{token:p.id,name:''});
  return c;
}
const last=(c,t)=>c.sent.findLast(m=>m.t===t);
function run(c,op,args={}){
  const i=++n;
  ask(c,{...args,op,i});
  const r=last(c,S2C.ANSWER);
  assert.equal(r.i,i);
  return r;
}
function ok(c,op,args){
  const r=run(c,op,args);
  assert(!r.err,op+' '+r.err);
  if(op==='prepareKit'&&c.raid&&args.pick!==undefined){
    const host=last(a,S2C.STAGE),guest=last(b,S2C.STAGE);
    assert.notEqual(host.me,guest.me);
    assert.deepEqual(host.team,guest.team);
    assert.deepEqual(host.hires,guest.hires);
    const own=guest.team[guest.me].card;
    const seen=host.team.find(row=>row.name===c.profile.name).card;
    const tab=conditionRows(args.tab,seen.gear,seen.vitals);
    assert.deepEqual(tab,conditionRows(args.tab,own.gear,own.vitals));
    assert(tab.length>0);
    assert(!JSON.stringify(host).match(/"(ticket|money|stash|uid|pockets|fee|token|rows)"/));
  }
  return r.data;
}
const a=connect('North'),b=connect('River'),p=b.profile;
function choose(tab,find=()=>true){
  const args={tab,id:b.raid?.id}, {ticket,rows}=ok(b,'prepareKit',args);
  const pick=rows.findIndex(find);
  assert(pick>=0,tab+JSON.stringify(rows));
  assert(!JSON.stringify(rows).includes('"uid"'));
  return {args:{...args,ticket,pick},row:rows[pick]};
}
const clock=Date.now;
let now=clock();
Date.now=()=>now;
try{
  const add=id=>{const item=makeItem(id);assert(addToGrid(p.stash,item));return item;};
  const food=add('l-rusks'),roll=add('l-repairkit'),kit=add('l-clean');
  const water=[...everyItem({inv:p.inv})].find(q=>q.id==='l-water');
  water.left=1;
  p.inv.equip.primary.fouling=54;
  p.inv.equip.sidearm=makeItem('pistol-mk3');
  p.inv.equip.sidearm.fouling=72;
  p.inv.equip.body=makeItem('rig-linesman',{condition:.6});
  p.body={at:now,food:12,water:30,parts:{leftThigh:{hp:8,knit:0},leftFoot:{hp:5,knit:1}}};
  p.stations.bench=1;
  p.traders.marchetti.rep=1;
  saveProfile(p);
  const paid=choose('Clean',r=>r.slot==='sidearm'&&r.fee>0);
  const initial=p.money;
  ok(b,'prepareKit',paid.args);
  assert.equal(p.money,initial-paid.row.fee);
  assert.equal(p.inv.equip.sidearm.fouling,0);
  assert(run(b,'prepareKit',paid.args).err);
  assert.equal(p.money,initial-paid.row.fee);
  const join=(c,what,args)=>ok(c,'squad',{do:what,...args});
  join(a,'make');join(b,'join',{code:last(a,S2C.SQUAD).code});
  function plan(){
    join(b,'ready',{on:true});join(a,'go');
    for(const c of [a,b]){
      ok(c,'deploy',{map:'checkpoint',squad:true,role:'pmc',countdown:true});
      assert(run(c,'prepareKit',{id:c.raid.id,tab:'Eat'}).err);
      ok(c,'loaded',{id:c.raid.id});
    }
    return a.raid;
  }
  const raid=plan(),id=raid.id,player=raid.players.get(b.id);
  const before=structuredClone(a.profile.inv);
  assert(run(b,'prepareKit',{tab:'Drink',id:id+1}).err);
  assert(run(b,'prepareKit',{tab:'sell',id}).err);
  assert(run(b,'heal',{uid:food.uid}).err);
  assert(run(b,'prepareKit',{id,tab:'Clean',pick:-1}).err);
  p.logistics.locks.push(food.uid);
  assert(!ok(b,'prepareKit',{id,tab:'Eat'}).rows.some(r=>r.label==='Rye Rusks'));
  p.logistics.locks=[];
  const snack=choose('Eat',r=>r.label==='Rye Rusks');
  assert(run(a,'prepareKit',snack.args).err);
  ok(b,'prepareKit',snack.args);
  assert.equal(p.body.food,42);
  assert.equal(player.actor.water,24);
  assert(!locate(p,food.uid));
  assert(run(b,'prepareKit',snack.args).err);
  const drink=choose('Drink',r=>r.label==='Water Canteen'&&!r.details.includes('Stash'));
  ok(b,'prepareKit',drink.args);
  assert.equal(player.actor.water,64);
  assert(!locate(p,water.uid)&&!locate({inv:player.inv},water.uid));
  const first=choose('Heal',r=>r.label==='Glovebox Tin');
  ok(b,'prepareKit',first.args);
  assert(player.actor.health.parts.leftThigh.hp>8);
  const doctor=choose('Heal',r=>r.label==='Ridgeway'),cash=p.money;
  ok(b,'prepareKit',doctor.args);
  assert.equal(p.money,cash-doctor.row.fee);
  assert(!player.actor.health.parts.leftFoot.fractured);
  assert.deepEqual(p.body.parts,{});
  p.logistics.locks.push(roll.uid);
  const repair=()=>choose('Repair',r=>r.slot==='body'&&r.method.includes('Roll'));
  assert(run(b,'prepareKit',repair().args).err);
  assert.equal(locate(p,roll.uid).item.left,150);
  p.logistics.locks=[];
  ok(b,'prepareKit',repair().args);
  assert(locate(p,roll.uid).item.left<150);
  assert.equal(player.actor.loadout.body.durability,p.inv.equip.body.maxDurability);
  const gun=choose('Repair',r=>r.slot==='primary'&&r.fee>0),price=p.money;
  ok(b,'prepareKit',gun.args);
  assert.equal(p.money,price-gun.row.fee);
  assert.equal(player.perks.money,p.money);
  assert.equal(player.actor.weapon.cooldown,0);
  const clean=choose('Clean',r=>r.method.includes('Cleaning kit'));
  ok(a,'planStart',{on:true,id});
  assert(run(b,'prepareKit',clean.args).err);
  assert.equal(player.actor.weapon.fouling,54);
  ok(a,'planStart',{on:false,id});
  ok(b,'prepareKit',choose('Clean',r=>r.method.includes('Cleaning kit')).args);
  assert(!locate(p,kit.uid));
  assert.equal(player.actor.weapon.fouling,0);
  assert.equal(player.actor.weapon,player.inv.equip.primary);
  assert.notEqual(player.inv,p.inv);
  assert.equal(player.kg,carriedWeight(p.inv));
  assert.equal(player.stats.looted,0);
  assert.deepEqual(a.profile.inv,before);
  const stage=last(a,S2C.STAGE);
  assert.equal(stage.count,2);
  const {vitals,gear}=stage.team[1].card;
  assert.deepEqual(conditionRows('Eat',gear,vitals),[['Food','42%']]);
  assert.deepEqual(conditionRows('Drink',gear,vitals),[['Water','64%']]);
  assert.deepEqual(conditionRows('Heal',gear,vitals),[['Health','100%']]);
  assert.equal(conditionRows('Clean',gear,vitals)[0][1],'0% fouling');
  assert.equal(conditionRows('Repair',gear,vitals)[0][1],gear[0].condition.join('/')+' durability');
  assert(!JSON.stringify(stage).includes('ticket'));
  assert(!JSON.stringify(stage).includes(roll.uid));
  const saved=JSON.parse(files.get('profiles/'+p.id+'.json'));
  assert.equal(saved.inv.equip.primary.fouling,0);
  assert.equal(saved.money,p.money);
  ok(a,'cancelLoad',{id});
  assert(run(b,'prepareKit',{tab:'Drink',id}).err);
  assert.equal(p.stats.raids,0);
  assert(!locate(p,kit.uid));
  assert.equal(p.body.water,64);
  const next=plan();
  ok(b,'prepareKit',choose('Drink').args);
  ok(a,'planStart',{id:next.id,on:true});
  now+=10001;
  tickRaid(next);
  assert(!next.assembly);
  assert(run(b,'prepareKit',{id:next.id,tab:'Heal'}).err);
  assert(next.players.get(b.id).actor.water>99);
  assert.equal(p.stats.raids,1);
  console.log('Lobby, private assembly services, inventory sync, paid and kit paths, cancellation and deployment passed.');
}finally{Date.now=clock;}
