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
