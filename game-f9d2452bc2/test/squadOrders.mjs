import assert from 'node:assert/strict';
import {newProfile} from '../server/profiles.js';
import {assemble} from '../server/assembly.js';
import {fieldPlan,sharePlan} from '../shared/data/logistics.js';
import {questsFor} from '../shared/data/quests.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {objectives,squadOrders} from '../client/ui/planner.js';
import {squadPins} from '../client/ui/squadPins.js';

const p=newProfile('Blue'),q=newProfile('Gold');
const all=side=>Object.fromEntries(questsFor(side).map(t=>[t.id,{s:'active',g:t.goals.map(()=>0)}]));
p.quests=all('contractor');p.scav.quests=all('scav');
const line=g=>g.do;
let count=0;
for(const id of mapIds()){
  const map=loadMap(id);
  for(const side of ['contractor','scav']){
    const compact=fieldPlan(p,id,side==='scav');
    assert(!JSON.stringify(compact).includes(p.id));
    const local=objectives(map,p,side,line);
    const remote=squadOrders(map,side,[{name:'Gold',you:true},{name:'Blue',plan:compact}],[]);
    assert.deepEqual(remote.filter(t=>t.at).map(t=>t.key).sort(),local.filter(t=>t.at).map(t=>t.key).sort());
    for(const t of remote){
      assert.deepEqual(t.owners.map(o=>o.i),[1]);
      const a=local.find(o=>o.key===t.key);
      assert.deepEqual(t.at,a.at&&{...a.at});
      count++;
    }
  }
}

const id='checkpoint',map=loadMap(id);
const steps={'district-tare':p.quests['district-tare']};
p.quests=structuredClone(steps);q.quests=structuredClone(steps);
const team=[{name:p.name,you:true},{name:q.name,plan:sharePlan(q,id,false)},{name:'Away',here:false,plan:sharePlan(q,id,false)}];
const mine=objectives(map,p,'contractor',line);
const group=squadOrders(map,'contractor',team,mine);
assert.equal(group.length,mine.length);
for(const t of group)assert.deepEqual(t.owners.map(o=>o.i),[0,1]);
const stop=group.find(t=>t.at?.z===map.basement);
assert(stop);
const near={at:{...stop.at,x:stop.at.x+1},owners:[{i:2}]};
const pins=target=>squadPins([stop,near],map.basement,p=>p,target)[0];
assert.equal(pins().cluster,2);
assert.deepEqual(pins().players,[0,1,2]);
assert.deepEqual(pins(stop.at).players,[0,1]);
assert.deepEqual(pins(near.at).players,[2]);
assert.equal(squadPins([stop],0,p=>p).length,0);
assert.equal(squadPins([stop,near],map.basement,p=>({x:p.x*30,y:p.y*30})).length,2);

// First to load need not be the leader. Both receive the same roster order.
const packets=[],players=new Map([q,p].map((profile,i)=>[i,{profileId:profile.id,role:'pmc',name:profile.name,
  inv:profile.inv,conn:{profile,send:m=>packets.push(m)}}]));
const raid={id:10,mapId:id,players};
assemble(raid,2,()=>{},p.id);
raid.assembly.announce();
assert.deepEqual(packets[0].team,packets[1].team);
assert(packets[0].team[1].leader);
assert.deepEqual(packets[1].team[0].plan,fieldPlan(q,id,false));
assert(!JSON.stringify(packets).includes(p.id));
q.quests['district-tare'].s='done';
raid.assembly.announce();
assert.equal(packets.at(-1).team[0].plan.jobs.length,0);
console.log(count,'public objectives checked across all maps and roles, with shared pins and staging updates.');
