import assert from 'node:assert/strict';
import { hello, ask } from '../server/session.js';
import { useStore } from '../server/profiles.js';
import { S2C } from '../shared/net/protocol.js';
import { tickRaid, extractBlocked } from '../server/raid.js';
import { RAID } from '../shared/tuning.js';
import { TEAM } from '../shared/sim/actor.js';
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
const a=login('Host'), b=login('Guest'), c=login('Third');
a.localOwner=true;
const restore={op:'recoverLobby',code:'K3STR3L5'.replace('L','J'),role:'scav',map:'checkpoint'};
assert(request(b,restore));
assert(request(a,{...restore,code:'bad'}));
assert(!request(a,restore));
const code=a.sq.code;
assert.equal(code,restore.code);
assert.equal(a.sq.role,'scav');
assert(!squad(b,'join',{code}));
assert(squad(b,'refresh'));
assert(!squad(a,'refresh'));
assert.equal(b.sq.refresh,'vote');
assert(squad(a,'go'));
assert(!squad(b,'decline'));
assert(!a.sq.refresh);
b.raid={};
assert(squad(a,'refresh'));
b.raid=null;
assert(!squad(a,'refresh'));
assert(!squad(c,'join',{code}));
assert(!a.sq.refresh);
assert(!squad(a,'refresh'));
assert(!squad(b,'agree'));
assert.equal(a.sq.refresh,'vote');
assert(!squad(c,'agree'));
assert.equal(b.sq.refresh,'now');
assert(!JSON.stringify(b.sq).includes(a.profile.id));
console.log('Lobby recovery, privacy, host authority, deployment guard, decline and unanimous reload passed.');

// A force update is host-only and requires a receipt from every browser.
// An active vote and a force update cannot overlap.
assert(squad(a,'forceUpdate'));
assert(!squad(a,'decline'));
assert(squad(b,'forceUpdate'));
b.raid={};assert(squad(a,'forceUpdate'));b.raid=null;
c.drill={};assert(squad(a,'forceUpdate'));c.drill=null;
let flushed=0;
for(const x of [a,b,c]) x.flushSave=()=>flushed++;
assert(!squad(b,'ready',{on:true}));
assert(!squad(a,'forceUpdate'));
assert.equal(flushed,3);
assert.equal(b.sq.update.stage,'check');
const version='game-0123456789', old=a.sq.update.n;
const ack=(who,build=version,n=who.sq.update.n)=>squad(who,'updateCheck',{n,build});
assert(squad(a,'go'));assert(deploy(b));assert(request(c,{op:'rename',name:'busy'}));
assert(!ack(a));assert(!ack(b,null)); // storage or page fetch failed
assert(!a.sq.update);assert(b.sq.members[1].ready);
assert(!squad(a,'forceUpdate'));assert(ack(b,version,old));
assert(!ack(a));assert(!ack(c,'game-9876543210'));
assert(!a.sq.update);
assert(!squad(a,'forceUpdate'));assert(!ack(a));assert(!ack(b));assert(!ack(b));
assert.equal(a.sq.update.stage,'check');
assert(!ack(c));
for(const x of [a,b,c]){
 assert.equal(x.sq.update.stage,'reload');
 assert(x.sq.members.every(m=>!m.ready));
 assert.equal(x.sq.code,code);
}
assert(deploy(c));
assert(squad(a,'forceUpdate'));
console.log('Host update guards, save flush, failure, version mismatch, stale and duplicate checks, ready reset and deployment lock passed.');
