import assert from 'node:assert/strict';
import {newProfile} from '../server/profiles.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {makeItem} from '../shared/items/registry.js';
import {addToGrid} from '../shared/items/inventory.js';
import {questsFor,quest} from '../shared/data/quests.js';
import {questOrders,activityOrders,focusFor,continueOrder,progressNote} from '../client/ui/raidOrders.js';
const p=newProfile('Reader'), map=loadMap('checkpoint');
const inv=structuredClone(p.inv);
const story=p.quests.line01={s:'active',g:[0,1]};
const tasks=(held=[])=>questOrders(map,p,'contractor',inv,held,map.extracts);
const first=tasks().find(t=>t.next);
assert.match(first.label,/Story.*Vessel/);
assert.match(first.text,/Parcel Office/);
const pin=focusFor(map,first);
assert(Number.isFinite(pin.x));
story.s='done';
const walk=p.quests.m4={s:'active',g:[0,1]};
const pin4=focusFor(map,tasks().find(t=>t.group==='quest/m4'));
assert(Number.isFinite(pin4.x));
const visit=[['m4',0]];
const search=continueOrder(map,tasks(visit),pin4);
assert(search.watch);
assert.equal(search.progress,'1/5');
assert.match(search.instruction,/Search/);
walk.g[1]=5;
const home=continueOrder(map,tasks(visit),search);
assert.match(home.instruction,/Extract alive/);
assert.match(progressNote(tasks(visit),new Set(['quest/m4'])),new RegExp(quest('m4').name+'.*Extract'));
walk.g[0]=1;
assert.match(continueOrder(map,tasks(),home).instruction,/Report to Marchetti/);
p.quests.reel={s:'active',g:[1,0]};
const proof=()=>tasks().find(t=>t.next&&t.group==='quest/reel');
assert.equal(proof().itemId,'proof-reel');
assert.match(proof().text,/Inspect/);
assert.match(proof().then,/Extract alive/);
assert(focusFor(map,proof()).x!=null);
const item=makeItem('proof-reel',{fir:true});
assert(addToGrid(inv.bag,item));
assert.match(proof().text,/Extract alive/);
item.fir=false;
assert.match(proof().text,/Inspect/);
assert(addToGrid(p.stash,makeItem('proof-reel',{fir:true})));
assert.match(proof().text,/Hand in/);
assert.deepEqual(questOrders(map,p,'scav',inv),[]);
const events=activityOrders([{name:'Courier complete',text:'Extract',count:'Extract'}],{name:'Storm',text:'Find cover'},[]);
assert.deepEqual(events.map(t=>t.kind),['activity','event']);
assert(focusFor(map,events[0]).watch);
assert(!continueOrder(map,[],focusFor(map,events[1])));
for(const side of ['contractor','scav']){
  const jobs=side==='scav'?p.scav.quests:p.quests;
  for(const q of questsFor(side))jobs[q.id]={s:'active',g:q.goals.map(()=>0)};
  for(const id of mapIds()){
    const area=loadMap(id), rows=questOrders(area,p,side,inv,[],area.extracts);
    assert.equal(new Set(rows.map(t=>t.track)).size,rows.length);
    for(const group of new Set(rows.map(t=>t.group))){
      const next=rows.filter(t=>t.group===group&&t.next);
      assert.equal(next.length,1,group);
      assert(!/undefined|NaN/.test(next[0].text));
      assert(focusFor(area,next[0]));
    }
  }
}
console.log('Both roles, all map journals, hand-in states, event separation and automatic next steps passed.');
