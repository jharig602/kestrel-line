import assert from 'node:assert/strict';
import {newProfile} from '../server/profiles.js';
import {available, accept, turnIn} from '../server/quests.js';
import {QUESTS,STORY,quest} from '../shared/data/quests.js';
import {levelXp,TRADERS} from '../shared/data/traders.js';
import {mapIds,mapDef} from '../shared/world/maps/index.js';
import {routeAccess} from '../shared/data/routes.js';
import {notices} from '../client/ui/notices.js';

const p=newProfile('Dispatch');
assert(!available(p,quest('v-window')));
p.xp=levelXp(2);
for (const id of ['v-window','r-linen']) {
  assert(available(p,quest(id)));
  assert.equal(notices(p).tasks.get(id),'New');
}
assert(!available(p,quest('v-pay')));
const destinations=new Set();
for(const step of STORY){
  p.xp=levelXp(step.level);
  assert.deepEqual(STORY.filter(q=>available(p,q)),[step]);
  for(const goal of step.goals) if(goal.map){
    destinations.add(goal.map);
    assert(routeAccess(p,mapDef(goal.map)).contractor.open,step.name);
  }
  assert.equal(accept(p,step.id),null);
  p.quests[step.id].g=step.goals.map(g=>g.n||1);
  assert.equal(turnIn(p,step.id),null);
  assert(turnIn(p,step.id));
}
// Hawksgate and the Tram Depot have a story of their own, in districtJobs.js.
assert.deepEqual(destinations,new Set(mapIds().filter(id=>!['garrison','tram','mall'].includes(id))));
for(const t of TRADERS){
  p.traders[t.id].met=true;
  const side=QUESTS.filter(k=>!k.chapter && k.from===t.id);
  assert(side.length>=2 && side.every(q=>q.reward.rep>0));
  for(const q of side) for(const goal of q.goals){
    if(goal.zone) assert(mapDef(goal.map).zones.some(z=>z.id===goal.zone),q.id);
  }
}
assert.equal(accept(p,'v-window'),null);
p.quests['v-window'].g=[1,1];
const rep=p.traders.vessel.rep;
assert.equal(turnIn(p,'v-window'),null);
assert.equal(p.traders.vessel.rep,rep+1);
assert(available(p,quest('v-pay')));
delete p.quests['line-slip'];
assert.deepEqual(STORY.filter(q=>available(p,q)).map(q=>q.id),['line-slip']);
assert(mapIds().every(id=>routeAccess(p,mapDef(id)).contractor.open));
console.log('All chapters reachable without side work. Level jobs, standing and older saves passed.');
