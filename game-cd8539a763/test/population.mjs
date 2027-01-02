import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { headcount as roll, threat, threatText } from '../shared/data/threat.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { navFor, indexOf, findPath } from '../server/ai/nav.js';
import { RAID, SQUAD } from '../shared/tuning.js';
import { itemDef } from '../shared/items/registry.js';

const headcount = { checkpoint:[6,8], tram:[2,4], mall:[10,13], freight:[8,11], mill:[8,12], blackpine:[9,13], resort:[9,12], quarry:[8,10], garrison:[8,10], relay:[10,12], tunnels:[10,13] };
for(const id of mapIds()){
  const [least,most]=headcount[id],seen=new Set();
  for(let seed=1;seed<=200;seed++)seen.add(roll(loadMap(id),seed));
  assert.deepEqual([...seen].sort((a,b)=>a-b),Array.from({length:most-least+1},(_,k)=>least+k),id+' any number in the range');
}
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const locals = r => r.bots.filter(b=>b.kind==='scav');
const hired = r => r.bots.filter(b=>b.kind==='contractor');
const enter = r => joinRaid(r,{id:1,send(){}},'Tester',{role:'pmc'});

// Advance the reinforcement clock without removing enemies or waiting twenty real minutes.
function wave(r, fraction) {
  const before = new Set(r.bots);
  r.world.ticksLeft = Math.round(r.map.durationTicks*(1-fraction));
  r.nextWave = r.world.tick+1;
  tickRaid(r);
  const added = r.bots.filter(b=>!before.has(b));
  assert(added.length<=2);
  for (const b of added) {
    assert.equal(b.kind,'scav');
    for(const p of r.players.values()) assert(distance(b.actor,p.actor)>=RAID.WAVE_CLEAR);
  }
  return added.length;
}

for (const id of mapIds()) {
  // [at the start, halfway, near the end, near the end with ten of them shot]
  const many = id === 'tram' ? [3, 5, 7, 3] : [6, 12, 18, 11];
  const rotations = new Set();
  for (let seed=1; seed<=12; seed++) {
    const more = seed%2 ? 0 : (SQUAD.MOST-1)*SQUAD.MORE;
    const r = createRaid(id,seed,{populate:true,more});
    const previous = 14*r.map.w*r.map.h/3200 + 6;
    // The few big finds come on top.
    const lying = [...r.ground.values()].filter((g) => !(g.item && itemDef(g.item.id).big) && !(g.grid?.items.length === 1 && itemDef(g.grid.items[0].item.id).big)).length;
    assert(lying <= Math.round(previous*.85) && lying > previous*.60, id+' loose spawns');
    const nav = navFor(r.map);
    assert.deepEqual(threat(r.map).contractors,headcount[id]);
    const count=roll(r.map,seed);
    assert(count>=headcount[id][0]&&count<=headcount[id][1]);
    assert.equal(threatText(r.map)[0],headcount[id].join(' to ')+(id==='garrison'?' Hawks':' Vipers and Hawks'));
    assert.equal(hired(r).length,count+more);
    assert.equal(locals(r).length,many[0]);
    assert.equal(r.quiet.length,2);
    for(const b of r.bots) {
      const a=b.actor;
      assert(nav.main[indexOf(nav,a.x,a.y,a.z)]);
      for(const s of r.quiet) assert(distance(a,s)>=RAID.SPAWN_CLEAR,id+' protected entry');
      if (b.kind==='contractor') {
        for(const o of r.bots) if(o.squad!==b.squad && o.kind!=='scav') {
          assert(distance(a,o.actor)>=RAID.SQUAD_APART,id+' squad spacing');
        }
      }
    }
    assert.equal(r.runs.length,3);
    for(const run of r.runs) {
      assert(run.length>=3);
      if(run===r.runs[0] && hired(r).some(b=>!b.section)) assert(hired(r).some(b=>r.runs.includes(b.beat)));
      assert(locals(r).some(b=>b.beat===run));
      for(const stop of run) assert(nav.main[indexOf(nav,stop.x,stop.y,stop.z)]);
      if(seed<=2) for(let i=0;i<run.length;i++) assert(findPath(nav,run[i],run[(i+1)%run.length]));
    }
    rotations.add(JSON.stringify(r.runs));
  }
  assert(rotations.size>1);
  const r=createRaid(id,721,{populate:true});
  enter(r);
  const departed=hired(r)[0];
  departed.gone=true;
  assert.equal(wave(r,.01),0);
  for(let k=many[0];k<many[1];k+=2)assert.equal(wave(r,.4),2);
  assert.equal(wave(r,.4),0);
  assert.equal(locals(r).length,many[1]);
  for(let i=0;i<4;i++) wave(r,.85);
  assert.equal(locals(r).length,many[2]);
  assert.equal(wave(r,.95),0);
  assert.equal(hired(r).length,roll(r.map,r.seed)-1);
  assert(!r.bots.includes(departed));
  const cleared=createRaid(id,721,{populate:true});
  const p=enter(cleared);
  p.stats.kills.push(...Array.from({length:10},()=>({kind:'scav'})));
  for(let i=0;i<5;i++) wave(cleared,.85);
  assert.equal(locals(cleared).length,many[3]);
  console.log(id,headcount[id].join(' to '),'contractors,',many.slice(0,3).join(' / '),'scavengers, no contractor replacements.');
}
