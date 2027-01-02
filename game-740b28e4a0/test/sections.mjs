import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { roster, regroup } from '../server/ai/sections.js';
import { mapIds } from '../shared/world/maps/index.js';
import { indexOf, navFor, findPath } from '../shared/world/nav.js';
import { extraSections, headcount } from '../shared/data/threat.js';
import { SIM, RAID } from '../shared/tuning.js';
import { lineOfSight } from '../shared/sim/grid.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const seen=new Set(),sizes=new Set();
for(const id of mapIds()){
  for(let seed=1;seed<=12;seed++){
    const raid=createRaid(id,seed,{populate:true});
    const {map,sections,bots}=raid,nav=navFor(map);
    const plans=roster(map,seed,headcount(map,seed));
    assert.deepEqual(sections.map(s=>[s.role,s.members.length]),plans.map(p=>[p.role,p.size]),id);
    assert((id==='tram'||sections.length>=1)&&sections.filter(s=>s.role==='sniper').length<=1);
    // On a map for beginners there may be only one pair.
    if(id!=='tram')assert(bots.some(b=>b.kind==='contractor'&&!b.section));
    if(id!=='tram')assert(bots.some(b=>b.kind==='contractor'&&!b.section&&raid.runs.includes(b.beat)));
    for(const team of sections){
      const {members,leader,role,route}=team;
      seen.add(role);sizes.add(members.length);
      if(map.core)for(const {actor} of members){
        const {w,h,y0}=map.core;
        assert.equal(actor.x>=w||actor.y<y0||actor.y>=y0+h,team.outer,id+' patrol placement');
      }
      assert(members.length>=3&&members.length<=5);
      assert(members.every(b=>b.squad===leader.squad&&b.section===team&&b.leaveAt===leader.leaveAt));
      assert(members.slice(1).every(b=>b.leader===leader&&gap(b.actor,leader.actor)<6));
      for(const b of members)for(const s of raid.quiet)assert(gap(s,b.actor)>=RAID.SPAWN_CLEAR);
      if(role==='sniper'){
        assert.notEqual(map.light,'dark');
        assert.equal(leader.actor.weapon.id,'rifle-cirque');
        assert.equal(leader.actor.weapon.mods.optic.id,'mod-scope');
      }
      assert(route.length>=2);
      for(const [i,p] of route.entries()){
        assert(nav.main[indexOf(nav,p.x,p.y,p.z)]);
        if(p.watch)assert(lineOfSight(map.grid,p.x,p.y,p.watch.x,p.watch.y));
        if(seed<=3)assert(findPath(nav,i?route[i-1]:leader.actor,p));
      }
      leader.gone=true;regroup(team);
      assert.notEqual(team.leader,leader);
      assert(members.slice(1).every(b=>b.leader===(b===team.leader?null:team.leader)));
    }
  }
}
assert.deepEqual([...seen].sort(),['military','recon','road','sniper']);
assert.deepEqual([...sizes].sort(),[3,4,5]);
assert.deepEqual(roster({w:90,h:90},1,4),[]);
const counts=[[168,156],[368,242],[672,436],[976,496],[1440,1000],[3000,3000]].map(([w,h])=>extraSections({w,h}));
assert.deepEqual(counts,[0,1,3,4,8,8]);

// Run every role through actual movement and path following without combat
// interfering. A sniper must watch, move, and settle at a different stop.
for(let seed=1;seed<=60&&seen.size;seed++){
  const raid=createRaid('checkpoint',seed,{populate:true});
  const team=raid.sections[0];
  if(!seen.delete(team.role))continue;
  raid.nextWave=0;raid.queue=[];
  team.orders=null; // The round itself. Where a job takes them is in test/orders.mjs.
  for(const b of raid.bots)if(b.section!==team){
    raid.world.actors.delete(b.actor.id);
    raid.drivers.delete(b.actor.id);
  }
  raid.bots=team.members;
  const a=team.leader.actor, stops=[];
  let previous=0,together=0;
  for(let i=0;i<120*SIM.HZ;i++){
    tickRaid(raid);
    if(team.members.every(b=>gap(b.actor,a)<22))together++;
    if(team.visits!==previous){
      stops.push({x:a.x,y:a.y,t:i/SIM.HZ});previous=team.visits;
    }
  }
  assert(stops.length>=2&&stops.some(p=>gap(p,stops[0])>4),team.role+' relocates');
  if(team.role==='sniper')assert(stops[1].t-stops[0].t>=15);
  assert(together>90*SIM.HZ,team.role+' travels together');
}
assert(!seen.size);
console.log('Patrol composition, spacing, leadership, routes, movement, sniper relocation and scale passed.');
