import assert from 'node:assert/strict';
import {hello,ask} from '../server/session.js';
import {useStore} from '../server/profiles.js';
import {tickRaid,extractBlocked} from '../server/raid.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {threat,BOSSES,tourDays} from '../shared/data/threat.js';
import {makeKit} from '../server/loot.js';
import {makeRng} from '../shared/core/rng.js';
import {RAID} from '../shared/tuning.js';

for (const id of Object.keys(BOSSES)) assert(makeKit('boss',makeRng(2),id));
for (const id of mapIds()){
  const def=loadMap(id), visits=new Set();
  for(let i=0;i<5;i++){
    const t=threat(def,i*tourDays);
    assert(t.boss && t.chance>0);
    assert.equal(t.boss,threat(def,(i+1)*tourDays-1).boss);
    if(t.boss.includes('Vale'))assert(t.guards>=3); // they have people too, since v2.15
    visits.add(t.boss);
  }
  assert.equal(visits.size,['checkpoint','resort','garrison','tunnels','tram','mall'].includes(id)?1:5);
}
const files=new Map();
useStore({read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)});
const c={id:'Host',rtt:0,send(){},close(){}};
hello(c,{name:'Tester'});
function enter(role,hostile){
  c.profile.scav.at=0;
  ask(c,{op:'deploy',role,map:'checkpoint',i:1});
  const r=c.raid,p=r.players.get(c.id);
  assert.equal(r.outlaws.has(p.actor.id),hostile);
  return p;
}
function extract(p,paid=false){
  const r=c.raid;
  if(paid)p.exits=r.map.extracts.filter(x=>x.require?.fee);
  const e=p.exits.find(x=>!!x.require?.fee===paid&&!extractBlocked(r,p,x));
  assert(e);
  Object.assign(p.actor,{x:e.x,y:e.y,z:e.z});
  p.zone=e;p.extract=RAID.EXTRACT_SECONDS;
  tickRaid(r);
  assert.equal(c.profile.last.how,'extracted');
  ask(c,{op:'leave',i:2});
}
const scav=enter('scav',false);
const a=c.raid.bots.find(b=>b.kind==='scav').actor;
a.killer={id:scav.actor.id,part:'thorax',bled:true};
a.alive=false;a.health.alive=false;
tickRaid(c.raid);
assert(c.raid.outlaws.has(scav.actor.id));
extract(scav);
assert.equal(c.profile.scav.rep,-1);
extract(enter('scav',true));
assert.equal(c.profile.scav.rep,0);
extract(enter('pmc',false),true);
assert.equal(c.profile.scav.rep,1);
console.log('Patrol rotation, betrayal, negative reputation and both extraction rewards passed.');
