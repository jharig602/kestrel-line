// Exercise the actual quest and deployment rules from a clean profile on each side.
import assert from 'node:assert/strict';
import { newProfile, useStore, saveProfile, loadProfile } from '../server/profiles.js';
import { ask } from '../server/session.js';
import { accept, handOver, progress, settleHeld, turnIn } from '../server/quests.js';
import { levelXp } from '../shared/data/traders.js';
import { whose } from '../shared/data/sides.js';
import { questsFor } from '../shared/data/quests.js';
import { routeAccess } from '../shared/data/routes.js';
import { mapIds, mapDef } from '../shared/world/maps/index.js';
import { tasksForMap } from '../client/ui/mapTasks.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid } from '../shared/items/inventory.js';

const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
const maps=mapIds().map(mapDef);
assert.deepEqual(maps.map(m=>m.level),[1,2,3,3,4,5,6,6,7,8,9]);
function denied(p,map,side,shared=false) {
  const answers=[],conn={profile:p,send:msg=>answers.push(msg)};
  const before=structuredClone(p);
  ask(conn,{op:'deploy',role:side==='scav'?'scav':'pmc',map:map.id,shared,i:2});
  assert.match(answers.at(-1)?.err,/locked/);
  assert(!conn.raid);
  assert.deepEqual(p,before);
}
for(const side of ['contractor','scav']) {
  const p=newProfile(side), player=whose(p,side);
  const access=m=>routeAccess(p,m)[side];
  assert(access(maps[0]).open);
  for(const q of questsFor(side)) for(const goal of q.goals) {
    if(goal.map) assert.ok(q.level>=mapDef(goal.map).level,q.name);
  }
  for(const map of maps.slice(1)) {
    if(map.id==='quarry'||map.id==='garrison'||map.id==='tram'||map.id==='mall'||map.id==='blackpine'||map.id==='mill'){
      const fresh=newProfile('woods');whose(fresh,side).xp=levelXp(map.level);
      assert.equal(routeAccess(fresh,map)[side].open,map.id==='tram'); // the only one of these with nothing to do first
      player.xp=levelXp(map.level)-1;assert(!access(map).open);
      player.xp++;assert(access(map).open);continue;
    }
    player.xp=levelXp(map.level);
    assert(!access(map).open);
    denied(p,map,side);
    if(side==='contractor') denied(p,map,side,true);
    let count=0;
    while(access(map).step) {
      assert(++count<12,'circular requirements');
      const q=access(map).step;
      assert.equal(accept(p,q.id),null,q.name);
      const held=[];
      for(const [i,g] of q.goals.entries()) {
        const at=mapDef(g.map || q.goals.find(o=>o.map)?.map || 'checkpoint');
        assert(access(at).open,q.name+' requires an inaccessible map');
        if(g.zone) assert(at.zones.some(z=>z.id===g.zone),g.zone);
        assert(tasksForMap(p,at).active.some(row=>row.q.id===q.id),q.id);
        if(g.do==='give'){
          for(let k=0;k<(g.n||1);k++) assert(addToGrid(p.stash,makeItem(g.item,{fir:true})));
          assert.equal(handOver(p,q.id,i),null);
        } else for(let k=0;k<(g.n||1);k++) progress(p,g.do,{map:at.id,zone:g.zone,zones:[g.zone],goal:[q.id,i],shots:0,seconds:60,worth:1e6},held,side);
      }
      settleHeld(p,held);
      assert(!access(map).open,'must report back first');
      assert.equal(turnIn(p,q.id),null,q.name);
    }
    player.xp=levelXp(map.level)-1;
    assert(!access(map).open);
    denied(p,map,side);
    player.xp++;
    assert(access(map).open);
    assert(routeAccess(p,map).scav.open);
    if(side==='scav') assert(!routeAccess(p,map).contractor.open);
  }
}
const old=newProfile('existing');
old.xp=levelXp(8); old.scav.xp=levelXp(4);
old.quests.line01={s:'done',g:[1,3]};
old.quests.line02={s:'active',g:[1,0]};
old.quests.line05={s:'active',g:[0,1]};
old.scav.quests.s1={s:'active',g:[0]};
saveProfile(old);
useStore(store);
const p=loadProfile(old.id);
const before=structuredClone(p);
const row=tasksForMap(p,mapDef('freight'));
assert(row.access.contractor.open && row.access.scav.open);
assert.deepEqual(row.active.map(r=>r.q.id),['line02','s1']);
assert.equal(row.active[0].goals.length,1);
assert.equal(row.active[0].goals[0].goal.zone,'depot');
assert(!tasksForMap(p,mapDef('resort')).active.length);
assert(!routeAccess(p,mapDef('tunnels')).scav.open);
assert.deepEqual(p,before);
for (const key of ['xp','quests','inv','stash','scav']) assert.deepEqual(p[key],old[key]);
console.log('Routes passed for both sides, including old saves, blocked deployment and all four unlock chains.');
