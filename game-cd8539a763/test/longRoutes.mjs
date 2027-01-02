globalThis.location={search:'?scale=long'};
import { besides } from '../shared/world/furniture.js';
import assert from 'node:assert/strict';
const {mapIds,loadMap,spawnPointIn,standable}=await import('../shared/world/maps/index.js');
const {navFor,indexOf,findPath}=await import('../shared/world/nav.js');
const {createRaid,joinRaid,tickRaid,exitsFor}=await import('../server/raid.js');
const {makeRng}=await import('../shared/core/rng.js');
const {forestPosts}=await import('../server/longRoutes.js');
const {SIM, RAID, MOVE}=await import('../shared/tuning.js');
const {raidMinutes}=await import('../shared/world/maps/longRaid.js');
const {exitState}=await import('../shared/world/exfils.js');
const {dropSeconds}=await import('../server/courier.js');
const rng=makeRng(6128);
for(const id of mapIds()){
 const map=loadMap(id),nav=navFor(map);
 const main=p=>nav.main[indexOf(nav,p.x,p.y,p.z||0)];
 const {w,h,land}=map;
 const min=Math.hypot(w,h)*.235;
 for(const p of [...map.spawns,...map.extracts,...map.posts,...land.hides])assert(main(p),id+' '+p.id);
 for(const c of map.containers)assert(besides(c).some(([x,y])=>nav.main[indexOf(nav,x,y,c.z)]),id+' '+c.id);
 for(const b of land.blocks){
  for(const [dx,dy] of [[b.rx,0],[-b.rx,0],[0,b.ry],[0,-b.ry]])assert(main({x:b.x+dx,y:b.y+dy}),id+' '+b.tag);
 }
 const start=map.spawns[0];
 assert.equal(dropSeconds(map,start,start),180);
 const far=land.entries?map.extracts.reduce((a,b)=>Math.hypot(a.x-start.x,a.y-start.y)>Math.hypot(b.x-start.x,b.y-start.y)?a:b):map.extracts.find(e=>e.name==='Last Convoy');
 assert(dropSeconds(map,start,far)>=Math.hypot(far.x-start.x,far.y-start.y)/MOVE.SPEED_WALK+60);
 if(id!=='tunnels')assert(map.containers.filter(c=>c.rations).length>=3,id);
 const lengths=[];
 assert.equal(map.durationTicks,raidMinutes[id]*60*SIM.HZ);
 for(const e of map.extracts)if(e.require?.after){
  const t=e.require.after;
  assert(t+RAID.EXTRACT_SECONDS<map.durationTicks/SIM.HZ);
  for(const role of ['pmc','scav']){
   assert(exitState(e,t-1,role,100000).blocked);
   assert(!exitState(e,t,role,100000).blocked);
  }
 }
 for(const s of map.spawns){
  const exits=exitsFor(map,s.x,s.y);
  assert(exits.length>=2&&exits.some(e=>!e.require));
  for(let j=0;j<8;j++)assert(standable(map,...spawnPointIn(map,s,rng)));
  for(const e of exits){
    assert(Math.hypot(e.x-s.x,e.y-s.y)>=(id==='tram'?14:min*.85));
    const path=findPath(nav,s,e);
    assert(path?.length,id+' '+s.id+' '+e.id);
    lengths.push(Math.round(path.slice(1).reduce((d,p,k)=>d+Math.hypot(p.x-path[k].x,p.y-path[k].y),0)));
  }
 }
 if(id==='blackpine')for(let i=0;i<20;i++)for(const p of forestPosts(map,map.posts,rng))assert(main(p)&&p.forest);
 assert(Math.max(...lengths)/MOVE.SPEED_WALK+180+RAID.EXTRACT_SECONDS<raidMinutes[id]*60*.5);
 // Two players arrive a tick apart with exactly one hold left on the clock.
 const clock=createRaid(id,7104);
 for(const i of [1,2])joinRaid(clock,{id:i,send(){}},'Timer'+i,{squad:'clock'});
 const [first,late]=clock.players.values();
 const exit=first.exits.find(e=>!e.require);
 const hold=RAID.EXTRACT_SECONDS*SIM.HZ;
 clock.world.ticksLeft=hold;
 clock.world.tick=map.durationTicks-hold;
 const enter=p=>Object.assign(p.actor,{x:exit.x,y:exit.y,z:exit.z});
 enter(first);
 tickRaid(clock);
 enter(late);
 for(let i=1;i<hold-1;i++)tickRaid(clock);
 assert(!first.over&&!late.over);
 tickRaid(clock);
 assert.equal(first.outcome,'extracted',id);
 assert.equal(late.outcome,'missing',id);
 assert.equal(clock.world.ticksLeft,0);
 const raid=createRaid(id,4412,{populate:true});
 joinRaid(raid,{id:1,send(){}},'Runner',{squad:'test'});
 joinRaid(raid,{id:2,send(){}},'Scout',{squad:'test'});
 const [a,b]=raid.players.values();
 assert.equal(a.spawnId,b.spawnId);
 assert.deepEqual(a.exits,b.exits);
 for(let t=0;t<90;t++)tickRaid(raid);
 console.log(id,raidMinutes[id]+' min',land.blocks.length,'buildings',map.spawns.length,'entries',lengths.length,'routes',Math.min(...lengths),'-',Math.max(...lengths),'m',raid.bots.length,'bots');
}
