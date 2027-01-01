import assert from 'node:assert/strict';
import { mapIds, loadMap, mapDef } from '../shared/world/maps/index.js';
import { navFor, indexOf, findPath } from '../server/ai/nav.js';
import { exitsFor } from '../server/raid.js';
import { questsFor } from '../shared/data/quests.js';
import { newProfile } from '../server/profiles.js';
import { levelXp } from '../shared/data/traders.js';
import { routeAccess } from '../shared/data/routes.js';
import { whose } from '../shared/data/sides.js';
import { FINDS } from '../shared/data/fieldwork.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid } from '../shared/items/inventory.js';
import { accept, handOver, progress, settleHeld, turnIn } from '../server/quests.js';

assert.deepEqual(mapIds().slice(0,5),['checkpoint','tram','freight','mill','blackpine']);
const m=loadMap('mill'),nav=navFor(m),rows=mapDef('mill').floors[0];
for(const mark of m.marks)for(let y=mark.y;y<mark.y+mark.h;y++)
  assert.equal(rows[y].slice(mark.x,mark.x+mark.w),(mark.kind==='paddle'?'!':'v').repeat(mark.w),mark.name);
for(const e of m.extracts)assert(m.spawns.some(s=>exitsFor(m,s.x,s.y).includes(e)));
assert.equal(m.land.spans.length,4); // two linked leaves at the timber weir
for(const [lo,hi,y,r] of m.land.spans){
  for(let x=lo;x<hi;x++)assert(nav.main[indexOf(nav,x+.5,y+.5,0)],'crossing obstructed '+[x,y]);
  for(const offset of [-8,8])assert(rows[y+offset].slice(lo,hi).includes('!'));
}
for(const side of ['contractor','scav']){
  const p=newProfile(side),who=whose(p,side);
  who.xp=levelXp(3);
  who.quests[side==='contractor'?'line01':'s1']={s:'done',g:[1,3]};
  assert(routeAccess(p,mapDef('mill'))[side].open);
  const q=questsFor(side).find(q=>q.id===(side==='contractor'?'mill-bell':'mill-loaf'));
  if(side==='contractor') {
    assert.equal(accept(p,q.id),'Not available');
    who.quests.line02={s:'done',g:[1,1]};
  }
  assert.equal(accept(p,q.id),null);
  const held=[];
  for(const [i,goal] of q.goals.entries()){
    const z=m.zones.find(v=>v.id===(goal.zone||FINDS.find(f=>f.id===goal.item).zone));
    assert(findPath(nav,m.spawns[0],{x:z.x0+1.5,y:z.y0+2.5,z:z.z}));
    if(goal.do==='give'){assert(addToGrid(p.stash,makeItem(goal.item,{fir:true})));assert.equal(handOver(p,q.id,i),null);}
    else progress(p,goal.do,{map:m.id,zone:goal.zone,goal:[q.id,i]},held,side);
  }
  assert.deepEqual(who.quests[q.id].g,q.goals.map(g=>g.do==='give'?1:0));
  settleHeld(p,held);
  assert.equal(turnIn(p,q.id),null);
}
console.log('Three surface crossings, all entries and exits, the story and scavenger jobs and the underground approach passed.');
