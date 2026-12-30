import assert from 'node:assert/strict';
import { questsFor } from '../shared/data/quests.js';
import { mapDef } from '../shared/world/maps/index.js';
import { objectivePlace } from '../shared/world/floors.js';
import { anywhereQuest } from '../client/ui/questSignals.js';
import { jobStops, journalGroups, series, startLog, fieldLog, needsExit } from '../client/ui/missionIndex.js';

let count=0,multi=0,places=0,any=0;
for(const side of ['contractor','scav']){
  const jobs=questsFor(side), original=JSON.stringify(jobs);
  const rows=jobs.map(q=>[q,'active']);
  const story=journalGroups(rows,'story');
  for(const group of story){
    if(group.id==='single')continue;
    const parts=group.rows.map(([q])=>series(q).part);
    assert.deepEqual(parts,[...parts].sort((a,b)=>a-b));
  }
  for(const mode of ['story','map','location']){
    const sections=journalGroups(rows,mode);
    for(const group of sections){
      const ids=group.rows.map(([q])=>q.id);
      assert.equal(ids.length,new Set(ids).size,group.name);
    }
    assert.deepEqual(new Set(sections.flatMap(g=>g.rows)),new Set(rows));
  }
  const maps=journalGroups(rows,'map'),sites=journalGroups(rows,'location');
  for(const row of rows){
    const [q]=row;count++;
    const expect=new Set(q.goals.map(g=>g.map).filter(Boolean));
    if(!expect.size&&q.district)expect.add(q.district);
    if(expect.size>1)multi++;
    if(anywhereQuest(q)){expect.add('any');any++;}
    assert.deepEqual(new Set(maps.filter(m=>m.rows.includes(row)).map(m=>m.id)),expect,q.id);
    for(const g of q.goals)if(g.zone){
      places++;
      const name=objectivePlace(mapDef(g.map),g.zone);
      assert(sites.some(s=>s.id===g.map+'/'+g.zone&&s.name.endsWith(name)&&s.rows.includes(row)),q.id);
      assert(jobStops(q).some(s=>s.spot?.id===g.zone&&s.map===g.map));
    }
    for(const stop of jobStops(q))assert(journalGroups([row],'location',stop.map).every(s=>s.id.startsWith(stop.map+'/')));
  }
  assert.equal(JSON.stringify(jobs),original);
}
const p={quests:{m4:{s:'active',g:[0,0]}},scav:{quests:{}}};
const start=startLog(p,'contractor'),held=[['m4',0]];
p.quests.m4.g[1]=3;
const result={how:'extracted',detail:{},map:'checkpoint'};
const changes=fieldLog(start,p,held,result);
assert.equal(changes.length,1);
assert.match(changes[0].steps[0].text,/extracted/);
assert.match(changes[0].steps[1].text,/0 → 3/);
assert.match(fieldLog(start,p,held,{...result,how:'killed'})[0].steps[0].text,/Lost/);
assert.deepEqual(fieldLog(startLog(p,'scav'),p,held,result),[]);
assert.deepEqual(p.quests.m4.g,[0,3]);
assert(needsExit({do:'plant'}));assert(!needsExit({do:'hold'}));
console.log('Journal verified', {count,multi,places,any});
