import { coatShown } from '../server/coat.js';
import assert from 'node:assert/strict';
import { heartbeatExpired } from '../server/net.js';
import { assemble } from '../server/assembly.js';
import { hello, ask } from '../server/session.js';
import { useStore } from '../server/profiles.js';
import { S2C } from '../shared/net/protocol.js';
import { tickRaid, extractBlocked } from '../server/raid.js';
import { RAID, SQUAD } from '../shared/tuning.js';
import { TEAM } from '../shared/sim/actor.js';
// Loading and readiness are not permission to start. A pause retains the roster.
{
  const players=new Map([1,2].map(id=>[id,{profileId:'p'+id,conn:{id,send(){}}}]));
  const raid={id:88,players};
  assemble(raid,2,()=>{},'p1');
  const gate=raid.assembly;
  const ask=(id,op='loaded',on)=>gate.request({id},{op,on,id:88});
  assert(!ask(1));
  assert(ask(1,'planStart',true));
  assert(ask(2,'planReady',true));
  assert(!ask(2));
  assert.equal(gate.start,0);
  assert(!ask(2,'planReady',false));
  assert(!ask(2)); // duplicate terrain receipt must not change the personal pause
  assert(ask(1,'planStart',true));
  assert(!ask(2,'planReady',true));
  assert.equal(gate.start,0);
  assert(!ask(1,'planStart',true));
  assert(gate.start>0);
  assert(ask(2,'planReady',false));
  assert(ask(2,'planStart',false));
  assert(!ask(1,'planStart',false));
  assert.equal(gate.start,0);
  assert(!ask(1,'planStart',true));
  assert(gate.start>0);
  for (const plan of [true,false]) {
    const solo={id:7,players:new Map([[1,players.get(1)]])};
    assemble(solo,1,()=>{},'p1');
    const requestSolo=(op,on)=>solo.assembly.request({id:1},{op,id:7,plan,on});
    assert(!requestSolo('loaded'));
    assert.equal(solo.assembly.start,0);
    assert(!requestSolo('planStart',true));
    assert(solo.assembly.start>0);
    assert(!requestSolo('planStart',false));
    assert.equal(solo.assembly.start,0);
  }
}
// Running out of time says who was still loading, and not before the five minutes are up.
{
  const said=[],players=new Map([1,2].map(id=>[id,{name:'P'+id,profileId:'p'+id,conn:{id,send(m){if(m.error)said.push(m.error);}}}]));
  const raid={id:89,players},now=Date.now;let clock=now();
  Date.now=()=>clock;
  assemble(raid,2,()=>{},'p1');
  assert(!raid.assembly.request({id:1},{op:'loaded',id:89}));
  clock+=SQUAD.GO_MOST*1000-1;raid.assembly.advance();assert(raid.assembly);
  clock+=1;raid.assembly.advance();assert(!raid.assembly);
  Date.now=now;
  assert.equal(said.length,2);assert.match(said[0],/P2 did not finish loading in time/);
}
const files=new Map();
useStore({read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)});
function login(name){
  const c={id:name,guest:name!=='Host',rtt:0,close(){},send(m){
    if(m.t===S2C.SQUAD)this.sq=structuredClone(m);
    if(m.t===S2C.STAGE) {
      this.stage=m;
      if(m.edit) (this.lines??=[]).push(m.edit);
    }
    if(m.t===S2C.WELCOME)this.welcome=m;
    if(m.t===S2C.ANSWER)this.error=m.err;
  }};
  hello(c,{name});return c;
}
function request(c,m){
  c.error='No answer';
  ask(c,{i:1,...m});return c.error;
}
const squad=(c,what,args={})=>request(c,{op:'squad',do:what,...args});
const deploy=(c,role='scav',check=false)=>request(c,{op:'deploy',map:'checkpoint',squad:true,role,ask:check});
const a=login('Host'),b=login('Buddy'),c=login('Late');
assert(!squad(a,'make'));
const code=a.sq.code;
assert(!squad(b,'join',{code}));
assert(!squad(b,'ready',{on:true}));
assert(squad(b,'role',{role:'scav'}));
assert(!squad(a,'role',{role:'scav'}));
assert(!a.sq.members[1].ready);
assert(!a.sq.members[1].gun);
assert.equal(a.sq.members[1].card.role,'scav');
assert(!a.sq.members[1].card.vitals,'do not leak the contractor body in scav mode');
// Everybody sees everybody's next borrowed kit, face and all, and never the Viper's own.
const lobbyKits=[a,b].map(who=>{
  const cards=[a,b].map(viewer=>viewer.sq.members.find(m=>m.name===who.profile.name).card),coat=coatShown(who.profile);
  assert.deepEqual(cards[0],cards[1]);
  assert.deepEqual(cards[0].gear.map(g=>g.id).sort(),Object.values(coat.inv.equip).filter(Boolean).map(it=>it.id).sort());
  assert.equal(cards[0].face,coat.face);assert(!cards[0].wear&&!JSON.stringify(cards[0]).includes('"uid"'));
  return cards[0];
});
assert.notDeepEqual(lobbyKits[0].gear,lobbyKits[1].gear);
assert(!JSON.stringify(a.sq).includes(b.profile.id));
b.profile.inv.equip={};
b.profile.scav.at=Date.now()+90000;
assert(squad(b,'ready',{on:true}));
b.profile.scav.at=0;
assert(!squad(b,'ready',{on:true}));
a.profile.scav.at=Date.now()+90000;
assert(squad(a,'go'));
a.profile.scav.at=0;
const kits=[a,b].map(x=>structuredClone(x.profile.inv));
assert(!squad(a,'go'));
assert.equal(b.sq.going.role,'scav');
const beforeWarmup=performance.now();
assert(b.terrainDeadline>beforeWarmup);
const silent={lastHeard:beforeWarmup,terrainDeadline:b.terrainDeadline};
assert(!heartbeatExpired(silent,beforeWarmup+25000));
assert(heartbeatExpired(silent,b.terrainDeadline+1));
assert(b.terrainDeadline-beforeWarmup>=SQUAD.GO_MOST*1000-50,'a slow phone has five minutes');
assert(heartbeatExpired(silent,beforeWarmup+SQUAD.GO*1000+1),'but not two without a word');
assert(!heartbeatExpired({...silent,lastHeard:beforeWarmup+200000},beforeWarmup+290000));
assert(heartbeatExpired({...silent,raid:{assembly:null}},beforeWarmup+25000));
assert(deploy(a,'pmc'));
assert(!deploy(a,'scav',true));
assert.equal(a.profile.scav.at,0);
assert(!deploy(b));
const realNow=Date.now;
let clock=Date.now();
Date.now=()=>clock;
const ready=c=>request(c,{op:'loaded',id:c.raid.id});
const confirm=c=>request(c,{op:'planStart',id:c.raid.id,on:true});
assert(!ready(b));assert.equal(b.stage.count,1);
clock+=4000;
tickRaid(b.raid);
assert.equal(b.raid.world.tick,0);
assert.equal(b.stage.left,null);
assert.match(request(b,{op:'prepareKit',tab:'Drink',id:b.raid.id}),/Borrowed kits/);

assert.equal(b.stage.total,2);
const sketch=(c,points,tool='draw')=>request(c,{op:'sketch',id:c.raid.id,z:0,points,tool,n:99});
assert(!sketch(b,[1,1]));
assert(!sketch(b,[],'undo'));
assert.equal(b.lines.at(-1).tool,'undo');
assert(!sketch(b,[2,3,101,150]));
assert.equal(b.lines[0].n,0);
assert(sketch(b,[2,3,-100,0]));
assert(!deploy(a));
const raid=a.raid;
assert.equal(b.raid,raid);
assert.equal(a.profile.scav.at,0);
assert.equal(a.profile.stats.raids,0);
assert.equal(raid.assembly.start,0);
assert(request(a,{op:'loaded',id:-1}));
assert(!request(a,{op:'loaded',id:raid.id,plan:true,sketch:[{z:0,points:[1,1]}]}));
assert.equal(a.stage.count,2);
assert.equal(a.terrainDeadline,undefined);assert.equal(b.terrainDeadline,undefined);
assert.deepEqual(a.lines[0].points,[2,3,101,150]);
assert.equal(b.lines.at(-1).n,1);
assert.equal(c.lines,undefined);
assert.equal(a.stage.team[a.stage.me].leader,true);
assert.equal(b.stage.team[b.stage.me].leader,false);
for(const who of [a,b]){
  const card=a.stage.team.find(m=>m.name===who.profile.name).card;
  assert.equal(card.role,'scav');
  assert.deepEqual(card.vitals,{health:100,food:100,water:100,injuries:[]});
  assert.equal(card.stats.kills,who.profile.sides.scav.kills);
  const promised=lobbyKits[who===a?0:1];
  assert.deepEqual(card.gear,promised.gear,'the kit the squad was shown is the one they arrive in');
  assert.equal(card.face,promised.face);
  assert.deepEqual(card.gear.map(g=>g.id).sort(),Object.values(raid.players.get(who.id).inv.equip).filter(Boolean).map(it=>it.id).sort());
  assert(!JSON.stringify(a.stage).includes(who.profile.id));
  assert(!JSON.stringify(card).includes('"uid"'));
}
assert.equal(b.stage.left,null);
clock+=30000;
tickRaid(raid);
assert.equal(raid.world.tick,0);
assert.equal(a.profile.stats.raids,0);
assert(!sketch(a,[1,1]));
assert(confirm(b));
assert(!confirm(a));
assert(sketch(a,[1,1]));
assert.equal(b.stage.left,10000);
assert.equal(a.stage.left,10000);
clock+=9999;
assert(!confirm(a));
assert(!ready(b)); // retransmitting a confirmation cannot restart the timer
tickRaid(raid);
assert.equal(raid.world.tick,0);
assert.equal(a.welcome,undefined);
assert.equal(a.profile.scav.at,0);
clock++;
tickRaid(raid);
assert.equal(raid.world.tick,1);
assert.equal(a.welcome.tick,0);
assert.equal(b.welcome.tick,0);
Date.now=realNow;
assert(squad(a,'role',{role:'pmc'}));
assert(!squad(c,'join',{code}));
assert.equal(c.sq.late,'checkpoint');
assert.equal(c.sq.lateRole,'scav');
assert(deploy(c,'pmc'));assert(!deploy(c));
const players=[a,b,c].map(x=>raid.players.get(x.id));
for(const p of players){
  assert.equal(p.role,'scav');
  assert.equal(p.actor.team,TEAM.SCAVENGER);
  assert.equal(p.side,players[0].side);
  assert.equal(p.spawnId,players[0].spawnId);
  assert.deepEqual(p.exits,players[0].exits);
  assert(p.conn.profile.scav.at>Date.now());
  assert.equal(p.conn.profile.sides.scav.raids,1);
  assert.equal(p.conn.profile.sides.contractor.raids,0);
}
const goods=players.map(p=>(p.inv.equip.primary||p.inv.equip.secondary).uid);
for (const p of players) {
  const e=p.exits.find(e=>!extractBlocked(raid,p,e));
  assert(e);
  Object.assign(p.actor,{x:e.x,y:e.y,z:e.z});
  p.zone=e;p.extract=RAID.EXTRACT_SECONDS;
}
tickRaid(raid);
for(const [i,x] of [a,b,c].entries()){
  assert.equal(x.profile.last.how,'extracted');
  assert.equal(x.profile.last.role,'scav');
  if(i<2)assert.deepEqual(x.profile.inv,kits[i]);
  assert.deepEqual(x.profile.haul.filter(it=>goods.includes(it.uid)).map(it=>it.uid),[goods[i]]);
  assert(!request(x,{op:'leave'}));
}
assert(!squad(a,'role',{role:'pmc'}));
assert(squad(b,'ready',{on:true}),'unarmed contractor must still be refused');
console.log('Scavenger squad launch, checks, late entry, personal cooldowns, separate hauls and safe contractor kits passed.');
