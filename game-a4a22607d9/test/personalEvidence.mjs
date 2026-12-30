import assert from 'node:assert/strict';
import { hello, ask } from '../server/session.js';
import { useStore, newProfile } from '../server/profiles.js';
import { S2C } from '../shared/net/protocol.js';
import { tickRaid, extractBlocked, raidAsk } from '../server/raid.js';
import { RAID } from '../shared/tuning.js';
import { questsFor } from '../shared/data/quests.js';
import { EVIDENCE } from '../shared/data/evidence.js';
import { evidenceNeeded } from '../server/quests.js';
import { makeInvGrid, locate } from '../shared/items/inventory.js';

const files = new Map();
useStore({read:f=>files.get(f)??null, write:(f,v)=>files.set(f,v)});
const profile = newProfile('Check');
const seen = new Set();
for (const side of ['contractor','scav']) {
  const jobs = side === 'scav' ? profile.scav.quests : profile.quests;
  for (const q of questsFor(side)) {
    const i = q.goals.findIndex(g=>g.do==='give' && EVIDENCE.some(e=>e.id===g.item));
    if (i<0) continue;
    const id = q.goals[i].item;
    jobs[q.id] = {s:'active',g:q.goals.map(()=>0)};
    assert(evidenceNeeded(profile,side).has(id));
    assert(!evidenceNeeded(profile,side==='scav'?'contractor':'scav').has(id));
    jobs[q.id].g[i] = 1;
    assert(!evidenceNeeded(profile,side).has(id));
    seen.add(id);
  }
}
assert.equal(seen.size,EVIDENCE.length);

function login(id,active) {
  const c={id,rtt:0,behind:()=>false,close(){},send(m){
    if (m.t===S2C.SQUAD) this.squad=m;
    if (m.t===S2C.ANSWER) this.err=m.err;
    if (m.t===S2C.OPENED) this.box=structuredClone(m);
  }};
  hello(c,{name:id});
  if(active)c.profile.quests.reel={s:'active',g:[0,0]};
  return c;
}
function request(c,op,params={}) {
  c.err='No response';ask(c,{i:1,op,...params});assert(!c.err,c.err);
}
const a=login('Host',true), b=login('Guest',true), d=login('Observer',false), team=[a,b,d];
request(a,'squad',{do:'make'});
for (const c of [b,d]) {
  request(c,'squad',{do:'join',code:a.squad.code});
  request(c,'squad',{do:'ready',on:true});
}
request(a,'squad',{do:'go'});
for(const c of team) request(c,'deploy',{squad:true,map:'checkpoint',role:'pmc'});
const raid=a.raid, player=c=>raid.players.get(c.id);
for(const c of team) request(c,'loaded',{id:raid.id});
request(a,'planStart',{id:raid.id,on:true});
const now=Date.now,start=raid.assembly.start;
Date.now=()=>start;
tickRaid(raid);
Date.now=now;
for(const bot of raid.bots) raid.world.actors.delete(bot.actor.id);
raid.bots.length=0;
const {evidenceSites}=await import('../shared/world/evidenceSites.js');
const {box,at}=evidenceSites(raid.map).sites.get(EVIDENCE[0].id);
const site=raid.containers.get(box.id), search=c=>request(c,'search',{id:site.id});
for (const c of [d,b,a]) {
  Object.assign(player(c).actor,at);
  search(c);
  player(c).action.left=.001;
  tickRaid(raid);
  assert.equal(c.box.id,site.id);
  assert(!c.box.grid.items.some(e=>e.item.id===site.evidence));
}
assert(!d.box.evidence);
const copy=c=>c.box.evidence.items[0].item, first=copy(a), second=copy(b);
assert.equal(first.id,'proof-reel');
assert.equal(second.id,first.id);
assert(first.fir && second.fir);
assert.notEqual(first.uid,second.uid);
const take=(c,it)=>raidAsk(raid,c,{op:'take',uid:it.uid});
assert(take(b,first));
assert(take(d,first));
const saved=player(a).inv;
player(a).inv={equip:{},pockets:makeInvGrid(0,0)};
assert.match(take(a,first),/No room .*1×1/);
player(a).inv=saved;
request(b,'move',{uid:second.uid,to:{c:'secure'}});
while(player(b).action)tickRaid(raid);
assert(!b.box.evidence && b.box.claimed);
assert(!a.box.claimed && !d.box.claimed);
assert.equal(copy(a).uid,first.uid);
request(a,'close');search(a);
assert.equal(copy(a).uid,first.uid);
assert.equal(take(a,first),null);
while(player(a).action)tickRaid(raid);
for(const [c,it] of [[a,first],[b,second]]) {
  request(c,'close');search(c);
  assert(!c.box.evidence && c.box.claimed);
  assert(take(c,it));
  assert(locate({inv:player(c).inv},it.uid));
  const p=player(c), exit=p.exits.find(e=>!extractBlocked(raid,p,e));
  Object.assign(p.actor,{x:exit.x,y:exit.y,z:exit.z});
  p.zone=exit;p.extract=RAID.EXTRACT_SECONDS;
  tickRaid(raid);
  assert.equal(c.profile.last.how,'extracted');
  request(c,'leave');
  request(c,'give',{id:'reel',goal:1});
  assert.equal(c.profile.quests.reel.g[1],1);
}
console.log('Eight evidence sites, independent squad pickups, full inventory retry, extraction and both hand-ins passed.');
