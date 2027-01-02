import assert from 'node:assert/strict';
import { SIM, TRAIN } from '../shared/tuning.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { navFor, indexOf } from '../shared/world/nav.js';
import { raidMap } from '../shared/world/controls.js';
import { railway, platform, aboard, services, trainAt, coachCells, casesAt, setTrainCover } from '../shared/world/rail.js';
import { createRaid, joinRaid, tickRaid, raidAsk } from '../server/raid.js';
import { snowBed } from '../client/render/express.js';
import { makeInventory } from '../shared/items/inventory.js';

let count=0;
for(let seed=1;seed<=10000;seed++){
  const s=services('freight',seed,1500)[0];
  if(!s)continue;
  count++;
  assert(s.at>=360&&s.at<=960&&s.until-s.at===90&&s.end-s.until===20&&s.at-s.start===40);
}
assert(count>1100&&count<1400);
assert.equal(trainAt(-1),null);
assert.equal(trainAt(40),0);
assert.equal(trainAt(129),0);
assert(trainAt(145)>0);
assert.equal(trainAt(150),null);
assert(snowBed({snow:1,wind:0},{snow:.4})>snowBed({snow:0,wind:0},{snow:.4}));
assert(snowBed({snow:0,wind:12},{snow:1})<.1);
for(const id of mapIds())for(const kind of ['train','tram']){
  const q=railway(id,kind);
  if(!q)continue;
  const base=loadMap(id),m=raidMap(base),old=m.grid.cells.slice();
  if(kind==='train'){
    for(let x=Math.max(1,q.from.x);x<Math.min(q.to.x,m.w-1);x++)for(let k=-1;k<=1;k++){
      const y=Math.floor(q.stop.y)+k;
      assert.equal(m.grid.cells[y*m.w+x],0,id+' obstructed rail at '+x+','+y);
    }
    const cells=coachCells(m,[]);
    assert(cells.length>80,id);
    setTrainCover(m,cells);
    assert.notDeepEqual(m.grid.cells,old);
    assert.deepEqual(base.grid.cells,old);
  }
  const nav=navFor(m);
  for(const p of [q.stop,platform(id,kind),...m.extracts,...m.spawns,...(kind==='train'?casesAt(id):[])]){
    assert(nav.main[indexOf(nav,p.x,p.y,p.z||0)],id+' '+kind+' cannot reach '+(p.name||JSON.stringify(p)));
  }
  setTrainCover(m,null);
  assert.deepEqual(m.grid.cells,old);
}

const profile={xp:1e6,quests:{},scav:{xp:0,quests:{}}};
for(const [id,kind] of [['freight','train'],['tram','tram']]){
  const finished=[],heard=[];
  const r=createRaid(id,20,{onEnd:(p,result)=>finished.push([p,result])});
  r.services=[{kind,start:0,at:1,until:3,end:4}];
  const add=i=>joinRaid(r,{id:i,profile,send:m=>{if(m.service)heard.push([i,m.service]);}},'Test '+i,{inv:makeInventory(),profileId:'test-'+i,role:i===3?'scav':'pmc'});
  const home=add(1),ride=add(2),scav=add(3),left=add(4);
  for(const p of [home,ride,scav,left]){
    Object.assign(p.actor,railway(id,kind).stop);
    p.actor.x+=p.conn.id-2.5;
    assert(aboard(r,p.actor,kind));
  }
  const until=t=>{while(r.world.tick<SIM.HZ*t)tickRaid(r);};
  const book=(p,to)=>raidAsk(r,p.conn,{op:'ticket',kind,to});
  assert(book(home,null),'cannot book outside the boarding period');
  until(1.1);
  for(const p of [home,ride,scav,left])assert(heard.some(([i,s])=>i===p.conn.id&&s.phase==='approach'));
  if(kind==='train'){
    for(const c of casesAt(id))assert(r.containers.get(c.id)?.grid.items.length>0);
    assert(r.map.trainCover.length>0);
  }
  const to=heard.find(([i,s])=>i===2&&s.inCar)?.[1]?.to;
  assert(to);
  assert(book(scav,to));
  assert(book(ride,'nonexistent'));
  assert.equal(book(ride,to),null);
  assert.equal(book(left,to),null);
  Object.assign(left.actor,platform(id,kind));
  until(3.1);
  assert.equal(finished.length,3);
  assert(finished.every(([p,e])=>e.how==='extracted'&&e.detail.fee===0));
  assert.equal(ride.continueTo,to);
  assert.equal(home.continueTo,null);
  assert.equal(scav.continueTo,null);
  assert.equal(left.over,false);
  if(kind==='train'){
    assert(!r.map.trainCover);
    for(const c of casesAt(id))assert(!r.containers.has(c.id));
  }
}
console.log('Train 217 in '+count+' / 10000 raids. Stops, weather, collision, aboard checks, tickets, tram and extraction verified.');
process.exit(0);
