// End to end through session, tickets, the server clock, inventory, save and stats.
import assert from 'node:assert/strict';
import { hello, ask, goodbye } from '../server/session.js';
import { useStore } from '../server/profiles.js';
import { tickRaid, hire, removeBot } from '../server/raid.js';
import { raidsOf } from '../server/record.js';
import { raidWith, activeRaids } from '../server/matchmaker.js';
import { S2C } from '../shared/net/protocol.js';
import { railway, platform } from '../shared/world/rail.js';
import { SIM, RIDE } from '../shared/tuning.js';
import { leg } from '../server/journey.js';
import { destination } from '../server/ride.js';
import { rideOdds } from '../server/loot.js';
import { makeItem } from '../shared/items/registry.js';
import { everyItem, stow } from '../shared/items/inventory.js';
import { rollBox } from '../server/trace.js';
import { makeRng } from '../shared/core/rng.js';

const files=new Map();
const store={read:key=>files.get(key)??null,write:(k,v)=>files.set(k,v)};
useStore(store);
let seq=0;
function login(token,guest=false) {
  const c={id:++seq,localOwner:!guest,guest,messages:[],close(){},send(m){
    this.messages.push(m);
    if(m.t===S2C.ANSWER)this.error=m.err;
    if(m.t===S2C.SQUAD)this.sq=m;
  }};
  hello(c,{name:'Rider '+seq,token});
  return c;
}
function askFor(c,op,fields={}) {
  c.error='missing answer';
  ask(c,{i:1,op,...fields});
  return c.error;
}
function ok(c,op,fields) {
  const err=askFor(c,op,fields);
  assert(!err,op+' '+err);
}
const me=c=>c.raid.players.get(c.id);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function arrive(raid,kind,riders) {
  raid.services=[{kind,start:0,at:0,until:(raid.world.tick+3)/SIM.HZ,end:9999}];
  for (const [i,c] of riders.entries()) {
    const a=me(c).actor;
    Object.assign(a,railway(raid.mapId,kind).stop);
    a.x+=i;
  }
  tickRaid(raid);
}
function depart(raid) {
  for(let i=0;i<4&&!raid.services[0].done&&raid.services[0].standing;i++)tickRaid(raid);
  assert(!raid.services[0].standing);
}
function recruit(c){
  c.profile.xp=500000;
  c.profile.quests.line01={s:'done',g:[1]};
  c.profile.quests.m4={s:'active',g:[0,0]};
  return c;
}
{
  const c=login();
  ok(c,'deploy',{map:'checkpoint'});
  assert.equal(destination(c.raid,me(c),'tram'),null,'no open connection');
  assert.equal(destination(c.raid,me(c),'train'),null);
  assert(askFor(c,'ticket',{kind:'train',to:'freight'}));
  arrive(c.raid,'train',[c]);
  assert(askFor(c,'ticket',{kind:'train',to:'freight'}));
  depart(c.raid);
  assert.equal(c.profile.last.how,'extracted');
  assert(!c.profile.ride);
}
{
  let c=recruit(login());
  const token=c.profile.id;
  ok(c,'deploy',{map:'checkpoint'});
  const old=c.raid, rider=me(c);
  const mate=hire(old,rider,{name:'Lark',face:51,grade:0});
  const other=hire(old,rider,{name:'Wren',face:30,grade:0});
  assert(mate&&other);
  const watch=makeItem('l-watch',{fir:true});
  assert(stow({inv:rider.inv},watch));
  rider.pendingVisits.push(['m4',0]);
  rider.actor.health.parts.thorax.hp=22;
  rider.actor.food=38;
  rider.actor.water=44;
  rider.actor.weapon.mag=2;
  mate.actor.health.parts.thorax.hp=32;
  mate.actor.weapon.mag=3;
  const gun=mate.actor.weapon.uid;
  const cash=c.profile.money;
  arrive(old,'tram',[c]);
  Object.assign(mate.actor,railway(old.mapId,'tram').stop);
  const to=destination(old,rider,'tram');
  assert(to);
  ok(c,'ticket',{kind:'tram',to});
  depart(old);
  assert.notEqual(old.id,c.raid.id);
  assert.equal(c.raid.mapId,to);
  assert.equal(c.raid.world.tick,0);
  assert.equal(raidWith(token),c.raid);
  assert.equal(c.profile.money,cash);
  assert.equal(c.profile.quests.m4.g[0],0);
  assert.deepEqual(me(c).pendingVisits,[['m4',0]]);
  assert.equal(me(c).actor.health.parts.thorax.hp,22);
  assert.equal(me(c).actor.food,rider.actor.food);
  assert.equal(me(c).actor.water,rider.actor.water);
  assert.equal(me(c).actor.weapon.mag,2);
  assert.equal(me(c).actor.weapon.uid,rider.actor.weapon.uid);
  assert([...everyItem({inv:me(c).inv})].some(it=>it.uid===watch.uid&&it.fir));
  const companions=c.raid.bots.filter(b=>b.employer);
  assert.equal(companions.length,1);
  assert.equal(companions[0].actor.weapon.uid,gun);
  assert.equal(companions[0].actor.weapon.mag,3);
  assert.equal(companions[0].actor.health.parts.thorax.hp,32);
  for(const b of c.raid.bots)if(!b.employer)assert(distance(me(c).actor,b.actor)>=RIDE.CLEAR);
  assert(distance(me(c).actor,platform(to,'tram'))<=RIDE.PLATFORM);
  assert(!c.messages.some(m=>m.t===S2C.RESULT));
  assert.equal(c.messages.filter(m=>m.t===S2C.WELCOME).length,2);
  assert(askFor(c,'prepareKit',{tab:'Drink'}));
  assert(askFor(c,'deploy',{map:'checkpoint'}));
  assert(askFor(c,'buy',{id:'l-watch'}));
  const live=me(c);
  goodbye(c);
  c=login(token);
  assert.equal(me(c),live,'live body takes priority');
  assert.equal(c.profile.stats.raids,2);
  assert.equal(raidsOf(c.profile).length,2);
  // Emulate losing the worker. Its new process has the save and no raid.
  const stopped=c.raid;
  goodbye(c);
  stopped.players.clear();
  delete stopped.transfer;
  useStore(store);
  c=login(token);
  assert.equal(c.raid.mapId,to);
  assert.equal(me(c).actor.weapon.uid,rider.actor.weapon.uid);
  assert.equal(me(c).actor.weapon.mag,2);
  assert.equal(me(c).actor.health.parts.thorax.hp,22);
  assert.equal(c.profile.stats.raids,2);
  assert.equal(raidsOf(c.profile).length,2);
  assert([...everyItem({inv:me(c).inv})].some(it=>it.uid===watch.uid&&it.fir));
  me(c).stats.xp=100;
  arrive(c.raid,'tram',[c]);
  depart(c.raid);
  assert.equal(c.profile.last.how,'extracted');
  assert(!c.profile.ride);
  assert.equal(c.profile.quests.m4.g[0],1);
  const rows=raidsOf(c.profile);
  assert.equal(rows[0].journey.id,rows[1].journey.id);
  assert.equal(rows[1].journey.leg,2);
  assert(rows[1].xp>=120);
  assert.equal([...everyItem({inv:c.profile.inv})].filter(it=>it.uid===watch.uid&&it.fir).length,1);
}
// Browser-hosted parties use the same matchmaker loop for both maps, even if
// the host chooses the menu or stays back and a guest carries on alone.
for (const choice of ['ride','home','stay']) {
  const host=recruit(login()), guest=recruit(login(undefined,true));
  const squad=(c,what,fields={})=>ok(c,'squad',{do:what,...fields});
  squad(host,'make');
  squad(guest,'join',{code:host.sq.code});
  squad(guest,'ready',{on:true});
  squad(host,'go');
  for (const c of [host,guest]) ok(c,'deploy',{map:'checkpoint',role:'pmc',squad:true});
  const old=host.raid;
  for (const c of [host,guest]) ok(c,'loaded',{id:old.id});
  ok(host,'planStart',{id:old.id,on:true});
  old.assembly.start=1;
  tickRaid(old);
  arrive(old,'train',choice==='stay'?[guest]:[host,guest]);
  if(choice!=='stay'){
    host.profile.quests.line01.s='active';
    assert.equal(destination(old,me(guest),'train'),null,'only common destinations');
    host.profile.quests.line01.s='done';
  }
  const to=destination(old,me(guest),'train');
  assert.equal(to,'freight');
  ok(guest,'ticket',{kind:'train',to});
  if(choice==='ride')ok(host,'ticket',{kind:'train',to});
  depart(old);
  const next=guest.raid;
  assert.equal(next.mapId,'freight');
  assert(activeRaids().includes(next));
  if(choice==='ride') {
    assert.equal(host.raid.id,next.id);
    assert.equal(me(host).side,me(guest).side);
    assert(distance(me(host).actor,me(guest).actor)>=.8);
    assert(distance(me(host).actor,me(guest).actor)<RIDE.PLATFORM);
    assert.equal(me(host).journey.id,me(guest).journey.id);
  } else if(choice==='home'){
    assert.equal(host.profile.last.how,'extracted');
    ok(host,'leave');
    assert(!host.raid);
  } else {
    assert.equal(host.raid.id,old.id);
    assert(!me(host).over);
    tickRaid(old);
  }
  tickRaid(next);
  assert.equal(next.world.tick,1);
  assert(!me(guest).over);
  assert.equal(next.players.size,choice==='ride'?2:1);
}
// A later death discards held visits and pays for the lost policy once.
{
  const c=recruit(login());
  c.profile.traders.marchetti.rep=1;
  ok(c,'insure');
  ok(c,'deploy',{map:'checkpoint'});
  const old=c.raid;
  me(c).pendingVisits.push(['m4',0]);
  const uid=me(c).actor.weapon.uid;
  assert(c.profile.insured.includes(uid));
  arrive(old,'train',[c]);
  ok(c,'ticket',{kind:'train',to:'freight'});
  depart(old);
  assert.equal(c.raid.mapId,'freight');
  assert(c.profile.insured.includes(uid));
  assert(!c.profile.returns.some(r=>r.items.some(it=>it.uid===uid)));
  ok(c,'leave');
  tickRaid(c.raid);
  assert.equal(c.profile.last.how,'killed');
  assert(!c.profile.ride);
  assert.equal(c.profile.quests.m4.g[0],0);
  assert(!c.profile.insured.includes(uid));
  assert.equal(c.profile.returns.flatMap(r=>r.items).filter(it=>it.uid===uid).length,1);
  assert(![...everyItem({inv:c.profile.inv})].some(it=>it.uid===uid));
}
// Free kits are exit-only. No one can choose a second stop as a Weasel.
{
  const c=recruit(login());
  ok(c,'deploy',{map:'checkpoint',role:'scav'});
  arrive(c.raid,'train',[c]);
  assert.equal(destination(c.raid,me(c),'train'),null);
  assert(askFor(c,'ticket',{kind:'train',to:'freight'}));
  depart(c.raid);
  assert(!c.profile.ride);
  assert.equal(c.profile.last.how,'extracted');
}
assert.deepEqual([0,1,2,3,4].map(n=>leg('A',n).bonus),[0,20,40,60,60]);
assert.deepEqual([0,1,2,3,4].map(n=>+rideOdds(n).toFixed(6)),[0,.15,.2775,.385875,.385875]);
{
  const map=activeRaids()[0].map;
  const c=map.containers.find(c=>c.kind==='crate'&&!c.arms&&!c.rations);
  assert(c);
  const counts=[0,0,0,0,0];
  for(let seed=1;seed<=180;seed++){
    const roll=stops=>rollBox({map,mapId:map.id,seed,stops},{...c,gw:20,gh:20},makeRng(seed)).items.map(e=>e.item.id);
    const normal=roll(0);
    for (let stop=1;stop<=4;stop++){
      const extra=roll(stop);
      assert.deepEqual(extra.slice(0,normal.length),normal);
      counts[stop]+=extra.length-normal.length;
    }
  }
  assert(counts[1]>0&&counts[1]<counts[2]&&counts[2]<counts[3]&&counts[3]===counts[4]);
}
console.log('Ride On transfers, host choices, claims and bonuses passed');
