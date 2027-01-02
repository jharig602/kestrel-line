import { besides } from '../shared/world/furniture.js';
import assert from 'node:assert/strict';
import { mapIds,loadMap,mapDef } from '../shared/world/maps/index.js';
import { circleFits } from '../shared/sim/grid.js';
import { exitsFor,createRaid,tickRaid,joinRaid } from '../server/raid.js';
import { BODY } from '../shared/tuning.js';
import { zoneAt } from '../shared/world/floors.js';

for(const id of mapIds()){
 const m=loadMap(id),w=m.w, h=m.h, allowed=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&circleFits(m.grid,x+.5,y+.5,BODY.RADIUS);
 const seen=new Set(), queue=[[Math.floor(m.spawns[0].x),Math.floor(m.spawns[0].y)]], zones=new Set();
 for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i], k=y*w+x;
   if(!allowed(x,y)||seen.has(k))continue;
   seen.add(k); zones.add(zoneAt(m,x+.5,y+.5)?.id);
   queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
 }
 const reachable=p=>seen.has(Math.floor(p.y)*w+Math.floor(p.x));
 console.log(id,w,h,m.containers.length,'containers,',seen.size,'connected tiles');
 for(const p of [...m.spawns,...m.extracts]) assert(reachable(p),id+' inaccessible '+p.id);
 for(const s of m.spawns)assert(exitsFor(m,s.x,s.y).some(e=>!e.require&&reachable(e)));
 for(const q of m.zones.filter(z=>z.name&&!z.z))assert(zones.has(q.id)||m.land?.entries&&m.zones.some(room=>zones.has(room.id)&&q.x0===room.x0&&q.y0===room.y0&&room.x1===q.x1&&room.y1===q.y1),id+' inaccessible '+q.id);
 for(const m0 of m.marks)assert(m0.x+m0.w<=w&&m0.y+m0.h<=h);
 for(const spawn of m.spawns)assert(m.marks.some(q=>q.id===spawn.mark));
 for(const c of m.containers.filter(c=>!c.z)){
   const x=Math.floor(c.x),y=Math.floor(c.y);
   assert(besides(c).some(([u,v])=>seen.has(Math.floor(v)*w+Math.floor(u))),id+' isolated container '+c.id);
 }
 const raid=createRaid(id,747,{populate:true});
 const player=joinRaid(raid,{id:1,send(){}},'test',{role:'scav'});
 for(let i=0;i<60;i++)tickRaid(raid);
 assert.equal(raid.world.tick,60);
 assert(Number.isFinite(player.actor.x));
}

import { HUSHED,WEAPONS,gunTag } from '../shared/items/weapons.js';
import { ITEMS,itemDef,makeItem,defaultAmmo } from '../shared/items/registry.js';
import { TRADERS,levelXp } from '../shared/data/traders.js';
import { QUESTS } from '../shared/data/quests.js';
import { makeActor } from '../shared/sim/actor.js';
import { emptyCommand,BTN } from '../shared/sim/commands.js';
import { stepWeapon } from '../shared/sim/weapon.js';
import { newProfile,useStore,loadProfile } from '../server/profiles.js';
import { ask,hello } from '../server/session.js';
import { collect,buy } from '../server/economy.js';
import { accept,handOver,progress,settleHeld,turnIn } from '../server/quests.js';
import { addToGrid } from '../shared/items/inventory.js';
import { makeRng } from '../shared/core/rng.js';
import { fillContainer } from '../server/loot.js';

for(const [id,w] of Object.entries(WEAPONS)){
 const a=makeActor({weapon:makeItem(id)});
 assert(gunTag(id,false)<HUSHED && itemDef(id).price>0 && itemDef(defaultAmmo(id)));
 const cmd=emptyCommand(); cmd.buttons=BTN.FIRE;
 assert.equal(stepWeapon(a,cmd,1/30),1,id);
 assert.equal(a.weapon.mag,w.magSize-1);
 a.reserve=itemDef(id).magId ? w.magSize : 1;cmd.buttons=BTN.RELOAD;
 for(let i=0;i<Math.ceil(w.reloadTime*30)+2+(w.burst?8:0);i++) // a burst finishes first
  stepWeapon(a,cmd,1/30);
 assert.equal(a.weapon.mag,w.magSize,id);
 if(itemDef(id).rarity<4){ // what a boss carries is not for sale
   const p=newProfile('shop');p.money=200000;p.traders.vessel={rep:10,spent:1e6};
   assert.equal(buy(p,'vessel',id,1),null,id);
 }
}
for(const t of TRADERS)for(const [, ...stock] of t.stock)stock.forEach(id=>assert(itemDef(id)));
const p=newProfile('courier');p.xp=2e5;
for(const q of QUESTS){
 assert(QUESTS.filter(x=>x.id===q.id).length===1);
 for(const [id] of q.reward.items||[])assert(itemDef(id));
 if(!q.chapter)continue;
 assert.equal(accept(p,q.id),null,q.id);
 const held=[];
 for(const [i,g] of q.goals.entries()){
   if(g.map)assert(mapDef(g.map).level<=q.level);
   if(g.zone)assert(mapDef(g.map).zones.some(z=>z.id===g.zone));
   if(g.do==='give'){
     assert(addToGrid(p.stash,makeItem(g.item,{fir:true})));
     assert.equal(handOver(p,q.id,i),null);
   }else for(let j=0;j<(g.n||1);j++)progress(p,g.do,{map:g.map,zone:g.zone,goal:[q.id,i],shots:0,seconds:60,worth:1e6},held);
 }
 settleHeld(p,held); assert.equal(turnIn(p,q.id),null,q.id);
}
const pool=new Set(),rng=makeRng(912);
for(const kind of ['locker','cabinet','toolbox','crate','safe']){
 for(let i=0;i<1600;i++)for(const e of fillContainer({kind,gw:5,gh:5},rng,3).items)pool.add(e.item.id);
}
for(const id of ['key-bond','key-relay',...['seal','fuse','meter','crystal','wrench','whistle','mittens','cocoa','flask','spool'].map(s=>'l-'+s)])assert(pool.has(id),id);
const files=new Map(),store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
for(const role of ['pmc','scav']){
 useStore(store);
 const c={id:role,send(m){assert(!m.err,m.err)}};
 hello(c,{});
 c.profile.traders.marchetti.rep=1;
 // Start the insurance check with Freight Yard unlocked for both roles.
 c.profile.xp=levelXp(5);
 c.profile.quests.line01=structuredClone(p.quests.line01);
 ask(c,{op:'insure'});
 const insured=[...c.profile.insured];
 assert(insured.length);
 ask(c,{op:'deploy',role,map:'freight'});
 ask(c,{op:'leave'});tickRaid(c.raid);
 useStore(store);
 const saved=loadProfile(c.profile.id);
 if(role==='scav')assert.deepEqual(saved.insured,insured);
 else {
   assert.equal(saved.returns[0].items.length,insured.length);
   assert.equal(collect(saved),0);
   assert.equal(collect(saved,Date.now()+3600000),insured.length);
   assert.equal(collect(saved,Date.now()+3600000),0);
 }
}
console.log('Passed',mapIds().length,'maps,',Object.keys(WEAPONS).length,'weapons,',QUESTS.length,'tasks,',Object.keys(ITEMS).length,'item definitions and solo save checks.');
