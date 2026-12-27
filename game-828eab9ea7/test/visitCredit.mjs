import assert from 'node:assert/strict';
import { hello, ask, goodbye } from '../server/session.js';
import { useStore, newProfile, saveProfile, loadProfile } from '../server/profiles.js';
import { makeGuests } from '../server/guests.js';
import { S2C } from '../shared/net/protocol.js';
import { tickRaid, extractBlocked } from '../server/raid.js';
import { RAID } from '../shared/tuning.js';
import { quest } from '../shared/data/quests.js';
import { complete } from '../server/quests.js';

const local=new Map();
const own={read:f=>local.get(f)??null,write:(f,v)=>local.set(f,v)};
useStore(own);
const guest=newProfile('Guest'),file='profiles/'+guest.id+'.json';
guest.traders.marchetti.rep=1;
saveProfile(guest);
const hostFiles=new Map();
const visitors=makeGuests(hostFiles,()=>{},(id,f,v)=>{assert.equal(id,guest.id);local.set(f,v);});
useStore(visitors.store);
assert.equal(visitors.admit(guest.id,[...local]),null);
function login(id,token) {
  const c={id,guest:!!token,rtt:0,behind(){return !!this.slow;},close(){},
    flushSave(){visitors.flush(token);},
    send(m) {
      if (m.t===S2C.SQUAD) this.squad=m;
      if (m.t===S2C.ANSWER) this.err=m.err;
      if (m.t===S2C.WELCOME) this.welcome=structuredClone(m);
      if (m.t===S2C.NOTE && m.reached?.length) this.visit=structuredClone(m);
      if (m.t===S2C.RESULT && token) this.atResult=JSON.parse(local.get(file));
    }};
  hello(c,{name:id,token});return c;
}
function request(c,op,params={}) {
  c.err='No response';ask(c,{i:1,op,...params});assert(!c.err,c.err);
}
const a=login('Host');
let b=login('Guest',guest.id);
request(b,'accept',{id:'m4'});
request(a,'squad',{do:'make'});
request(b,'squad',{do:'join',code:a.squad.code});
request(b,'squad',{do:'ready',on:true});
request(a,'squad',{do:'go'});
for(const c of [a,b]) request(c,'deploy',{squad:true,map:'checkpoint',role:'pmc'});
const raid=a.raid, player=raid.players.get(b.id);
assert.equal(raid,b.raid);
for(const c of [a,b]) request(c,'loaded',{id:raid.id});
for(const c of [a,b]) request(c,'planReady',{id:raid.id,on:true});
const now=Date.now, start=raid.assembly.start;
Date.now=()=>start;
tickRaid(raid);
Date.now=now;
for(const bot of raid.bots) raid.world.actors.delete(bot.actor.id);
const zone=raid.map.zones.find(z=>z.id==='warehouse');
Object.assign(player.actor,{x:(zone.x0+zone.x1)/2,y:(zone.y0+zone.y1)/2,z:zone.z});
const advance=n=>{while(n--)tickRaid(raid);};
advance(16);
assert.deepEqual(b.visit.reached,[['m4',0]]);
assert.deepEqual(b.profile.quests.m4.g,[0,0],'not banked yet');
advance(6);
b.slow=true;advance(5);b.slow=false;advance(5);
goodbye(b);
b=login('Rejoined',guest.id);
assert.equal(b.raid,raid);
assert.deepEqual(b.welcome.reached,[['m4',0]]);
for (let i=0;i<5;i++) raid.onProgress(player,'search',{map:'checkpoint',kind:'crate'});
assert.deepEqual(b.profile.quests.m4.g,[0,5]);
const exit=player.exits.find(e=>!extractBlocked(raid,player,e));
assert(exit);
Object.assign(player.actor,{x:exit.x,y:exit.y,z:exit.z});
player.zone=exit;player.extract=RAID.EXTRACT_SECONDS;
tickRaid(raid);
assert.equal(b.profile.last.how,'extracted');
assert.deepEqual(b.profile.quests.m4.g,[1,5],'guest visit must survive network snapshots');
assert(!a.profile.quests.m4);
assert(complete(b.profile,quest('m4')));
assert.deepEqual(b.atResult.quests.m4.g,[1,5],'guest save precedes results');
request(b,'leave');
goodbye(b);visitors.flush(guest.id);
assert(!hostFiles.has(file));
useStore(own);
const home=login('Home',guest.id);
assert.deepEqual(home.profile.quests.m4.g,[1,5]);
request(home,'finish',{id:'m4'});
assert.equal(home.profile.quests.m4.s,'done');
console.log('Guest visit, backpressure, five searches, exfil, guest save and home turn-in passed.');

// Only old, active reports with evidence in the last result qualify. Do
// not invent searches, auto-pay the reward, or repeat recovery on reload.
const old=structuredClone(home.profile);
delete old.visitCreditFixed;
old.quests.m4={s:'active',g:[0,3]};
for(const patch of [null,{role:'scav'},{how:'killed'},{map:'freight'},{stats:{zones:['cinema']}},{stats:{zones:5}}]){
  const copy=structuredClone(old);
  Object.assign(copy.last,patch);
  local.set(file,JSON.stringify(copy));useStore(own);
  const recovered=loadProfile(copy.id);
  assert.deepEqual(recovered.quests.m4,{s:'active',g:[patch?0:1,3]});
  assert.equal(recovered.money,copy.money);
  assert.equal(recovered.mail.length,copy.mail.length+(patch?0:1));
  useStore(own);
  assert.equal(loadProfile(copy.id).mail.length,recovered.mail.length);
}
delete old.quests.m4;
local.set(file,JSON.stringify(old));useStore(own);
const later=loadProfile(old.id);
later.quests.m4={s:'active',g:[0,0]};
saveProfile(later);useStore(own);
assert.deepEqual(loadProfile(old.id).quests.m4.g,[0,0]);
console.log('One-time last-raid recovery and exclusions passed.');
