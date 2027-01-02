import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { circleFits } from '../shared/sim/grid.js';
import { guide, exitDistance } from '../client/ui/exfil.js';
import { createRaid, joinRaid, tickRaid, exitsFor, extractBlocked } from '../server/raid.js';
import { RAID, SIM } from '../shared/tuning.js';
import { exitState } from '../shared/world/exfils.js';
import { stairsOf } from '../shared/sim/deck.js';

let count=0,paths=0;
for (const id of mapIds()) {
  const m=loadMap(id),assigned=new Set();
  for (const e of m.extracts) {
    assert.ok(e.approach && e.kind);
    assert.ok(circleFits(m.floors[e.z||0].walls,e.x,e.y,e.radius),id+' '+e.name);
    if(e.require?.after){
      assert.equal(exitState(e,e.require.after-1,'pmc',0).blocked,'Opens in 0:01');
      assert.equal(exitState(e,e.require.after,'pmc',0).blocked,null);
    }
    if(e.require?.fee){
      assert.ok(exitState(e,0,'pmc',0).blocked);
      assert.equal(exitState(e,0,'scav',0).cost,0);
      assert.equal(exitState(e,0,'pmc',e.require.fee).blocked,null);
    }
    count++;
  }
  for(const s of m.spawns) {
    const available=exitsFor(m,s.x,s.y);
    assert.equal(new Set(available).size,available.length);
    assert(available.some(e=>!e.require));
    assert(available.length>=3 && available.length<=4);
    for(const e of available){
      assert(exitDistance(s,e)>(id==='tram'?14:35));
      assigned.add(e.id);
      const walk=guide(m,e);
      const route=walk(s,0);
      assert.ok(route && route.metres>=exitDistance(s,e)-1);
      const end=route.path.at(-1);
      assert(exitDistance(e,end)<.01);
      assert.equal(walk(end,5000).metres,0);
      paths++;
    }
  }
  if(m.basement!=null){
    const s=stairsOf(m.floors[m.basement])[0];
    const r=guide(m,m.extracts[0])({...s,z:m.basement},0);
    assert.ok(r.path.some(q=>q.z===0));
  }
  assert.equal(assigned.size,m.extracts.length);
}
const raid=createRaid('checkpoint',75,{populate:false});
const join=id=>joinRaid(raid,{id,send(){}},'Tester'+id,{role:'pmc',perks:{money:0},squad:'pair'});
const p=join(1),q=join(2);
assert.deepEqual(p.exits,q.exits);
assert.ok(extractBlocked(raid,p,raid.map.extracts.find(e=>e.require?.fee)));
const e=p.exits.find(e=>!e.require);
const before={x:p.actor.x,y:p.actor.y,z:p.actor.z};
function enter() { Object.assign(p.actor,{x:e.x,y:e.y,z:e.z}); }
enter();
for(let i=0;i<30;i++) tickRaid(raid);
assert(p.extract>0 && !p.over);
Object.assign(p.actor,before); tickRaid(raid); assert.equal(p.extract,0);
enter();
for(let i=0;i<Math.ceil(RAID.EXTRACT_SECONDS*SIM.HZ)+2;i++)tickRaid(raid);
assert(p.over);
console.log(count+' sites, '+paths+' spawn routes, squad, timing, fees, interruption and extraction passed');

const {heading,exitBriefing}=await import('../client/ui/exfil.js');
assert.deepEqual([-90,-45,0,45,90,135,180,-135,-90.2,269,270].map(d=>heading(d*Math.PI/180)),
  ['N 000°','NE 045°','E 090°','SE 135°','S 180°','SW 225°','W 270°','NW 315°','N 000°','N 359°','N 000°']);
const peek=exitBriefing();
assert.equal(peek.visible(100,true),false);
assert.equal(peek.visible(20000,false),true);
assert.equal(peek.visible(27999,false),true);
assert.equal(peek.visible(28000,false),false);
peek.toggle(29000);
assert.equal(peek.visible(29001,false),true);
assert.equal(peek.visible(30000,true),false);
peek.toggle(30100);
assert.equal(peek.visible(30200,false),false);
peek.reset();
assert.equal(peek.visible(30300,false),true);
console.log('Compass bearings, deployment briefing, timed recall and early dismissal passed.');
