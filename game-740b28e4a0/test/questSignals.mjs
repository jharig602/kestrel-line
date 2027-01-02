import assert from 'node:assert/strict';
import {newProfile} from '../server/profiles.js';
import {levelXp} from '../shared/data/traders.js';
import {questsFor} from '../shared/data/quests.js';
import {mapDef,mapIds} from '../shared/world/maps/index.js';
import {questCounts,storyQuest,anywhereQuest,markedOrder} from '../client/ui/questSignals.js';
import {tasksForMap} from '../client/ui/mapTasks.js';
globalThis.localStorage={getItem:()=>null};
const {hitTargets}=await import('../client/ui/raidAtlas.js');
const p=newProfile('Map test');
p.quests={line01:{s:'active',g:[0,0]},v2:{s:'active',g:[0]},r1:{s:'active',g:[1,0]}};
p.scav.quests={s1:{s:'active',g:[0]},s7:{s:'active',g:[0]}};
const start=()=>tasksForMap(p,mapDef('checkpoint'));
assert.deepEqual(questCounts(start().local),{contractor:1,scav:1,story:1});
assert.deepEqual(questCounts(start().anywhere),{contractor:2,scav:1,story:0});
assert(!tasksForMap(p,mapDef('tunnels')).active.length);
p.quests.line01.g=[1,3];
assert.equal(questCounts(start().local).story,0);
p.xp=p.scav.xp=levelXp(20);
for(const side of ['contractor','scav']){
  const who=side==='scav'?p.scav:p;
  for(const q of questsFor(side))who.quests[q.id]={s:'active',g:q.goals.map(()=>0)};
}
for(const id of ['line01','line02','line05','line07'])p.quests[id].s='done';
const snapshot=structuredClone(p);
for(const id of mapIds()){
  const r=tasksForMap(p,mapDef(id));
  assert.equal(r.local.length+r.anywhere.length,r.active.length);
  assert.equal(r.active.length,new Set(r.active.map(t=>t.q.id)).size);
  assert.deepEqual(questCounts(r.anywhere),{contractor:14,scav:10,story:0});
  assert(r.local.every(t=>!anywhereQuest(t.q)&&t.q.goals.some(g=>g.map===id)));
  assert(['garrison','tram','mall'].includes(id)?r.local.length:r.local.some(t=>storyQuest(t.q)&&t.q.nightChapter));
}
assert.deepEqual(p,snapshot);
const a={id:1},b={id:2},e={id:3},peers=[{pin:a},{pin:b}];
const hits=[{x:15,y:10,e:a,peers},{x:15,y:38,w:112,h:16,peers},{x:45,y:10,e}];
assert.deepEqual(hitTargets(hits,{x:15,y:10}),[a,b]);
assert.deepEqual(hitTargets(hits,{x:68,y:38}),[a,b]);
assert.deepEqual(hitTargets(hits,{x:43,y:10}),[e]);
assert.deepEqual(hitTargets(hits,{x:85,y:38}),[]);

// Planning highlights the actual next stop, including upstairs rooms and
// evidence behind locks, without guessing locations from generic task text.
const map={id:'test',zones:[{id:'key',name:'Telegraph Office'},
  {id:'vault',name:'Exchange Bank',z:1}],extracts:[{id:'west',name:'Smuggler Cut'}]};
globalThis.document={createElement:tag=>({tag,nodeType:1,append(value){this.value=value;}})};
try{
  const marked=(text,goal)=>markedOrder(map,text,goal).filter(n=>n.tag==='mark').map(n=>n.value);
  assert.deepEqual(marked('Telegraph Office · Search Archive Rack for the key, then Exchange Bank',
    {placeId:'key',via:'Archive Rack',nextPlaceId:'vault'}),['Telegraph Office','Archive Rack','Exchange Bank · Floor 2']);
  assert.deepEqual(marked('Visit Exchange Bank · Floor 2',{zone:'vault'}),['Exchange Bank · Floor 2']);
  assert.deepEqual(marked('Extract by Smuggler Cut',{via:'west'}),['Smuggler Cut']);
  assert.deepEqual(marked('Find the Exchange Bank key',{}),[]);
  assert.deepEqual(markedOrder(mapDef('checkpoint'),'Find Returned Letter',{do:'give',item:'proof-letter'})
    .filter(n=>n.tag==='mark').map(n=>n.value),['Parcel Office']);
  assert.deepEqual(markedOrder(map,'<untrusted> Visit Telegraph Office',{zone:'key'})[0],'<untrusted> Visit ');
}finally{delete globalThis.document;}
console.log('Quest counts, destination highlights, shared markers, label hit areas and exits passed.');
