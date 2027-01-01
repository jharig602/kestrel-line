import assert from 'node:assert/strict';
globalThis.location={search:'?scale=long'};
const {mapIds,loadMap}=await import('../shared/world/maps/index.js');
const {entriesFor,sectorFor,inSector}=await import('../shared/world/sector.js');
const {navFor,sectorNav,indexOf,findPath}=await import('../shared/world/nav.js');
const {zoneAt}=await import('../shared/world/floors.js');
const {exitState}=await import('../shared/world/exfils.js');
const {SCAV_QUESTS}=await import('../shared/data/quests.js');
const {evidenceSites}=await import('../shared/world/evidenceSites.js');
const {EVIDENCE}=await import('../shared/data/evidence.js');
const {itemDef}=await import('../shared/items/registry.js');
const {canTouch}=await import('../shared/sim/vision.js');
const {SIM,ACTION}=await import('../shared/tuning.js');
const {stepBorder}=await import('../server/border.js');
const {stepActor}=await import('../shared/sim/movement.js');
const {emptyCommand}=await import('../shared/sim/commands.js');
const {createRaid,joinRaid}=await import('../server/raid.js');
const {rotatingExits}=await import('../server/exitRotation.js');
const {startIncident}=await import('../server/incidents.js');
const {progress,settleHeld}=await import('../server/quests.js');
for(const id of mapIds()){
 const m=loadMap(id),s=sectorFor(m,'scav'),nav=sectorNav(m,s),all=navFor(m),starts=entriesFor(m,'scav');
 const fraction=s?s.w*s.h/(m.w*m.h):1;
 assert(starts.length>=2);
 if(m.land.entries)assert.equal(s,null);else assert(fraction>=.45&&fraction<=.55);
 assert.equal(sectorFor(m,'pmc'),null);
 assert.equal(sectorFor({id},'scav'),null);
 assert.equal(entriesFor(m,'pmc'),m.spawns);
 if(s)assert.notEqual(nav,all);else assert.equal(nav,all);
 const inside=p=>inSector(s,p)&&nav.main[indexOf(nav,p.x,p.y,p.z||0)];
 const boxes=m.containers.filter(c=>inSector(s,c)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{
   const p={x:c.x+dx,y:c.y+dy,z:c.z};
   return inside(p)&&canTouch(m,p,c,ACTION.REACH);
 }));
 const goals=SCAV_QUESTS.flatMap(q=>q.goals).filter(g=>!g.map||g.map===id);
 const targets=[];
 for(const g of goals){
   if(g.do==='search')assert(boxes.filter(c=>c.kind!=='safe').length>=g.n,id);
   if(g.do==='visit'){
     const zone=m.zones.find(q=>q.id===g.zone);
     assert(zone,id+' '+g.zone);
     const z=zone.z||0;
     let target;
     for(let y=zone.y0;y<=zone.y1&&!target;y++)for(let x=zone.x0;x<=zone.x1;x++){
       const p={x:x+.5,y:y+.5,z};
       if(inside(p)&&(zoneAt(m,p.x,p.y,z)?.id===g.zone||m.land.entries&&g.zone.startsWith("outer-"))){target=p;break;}
     }
     assert(target,id+' '+g.zone);
     targets.push(target);
   }
   if(g.do==='give'){
     const item=itemDef(g.item),proof=EVIDENCE.find(q=>q.id===g.item&&q.map===id);
     if(proof)assert(boxes.some(c=>c.id===evidenceSites(m).sites.get(proof.id).box.id),proof.id);
     if(item.sources&&item.region===id)assert(boxes.some(c=>item.sources.includes(c.kind)&&c.kind!=='safe'),item.id);
   }
 }
 for(const spawn of starts){
   assert(inside(spawn));
   const exits=new Set();
   for(let seed=1;seed<=64;seed++){
     const list=rotatingExits(m,spawn.x,spawn.y,seed,'scav');
     assert.equal(new Set(list).size,Math.max(3,m.active-1));
     assert(list.filter(e=>!exitState(e,0,'scav',0).blocked).length>=2);
     for(const g of goals.filter(g=>g.via))assert(list.some(e=>e.id===g.via&&!exitState(e,0,'scav',0).blocked));
     list.forEach(e=>exits.add(e));
   }
   for(const target of [...targets,...exits]){
     const route=findPath(nav,spawn,target);
     assert(route?.length&&route.every(inside),id+' path '+target.id);
   }
 }
 const r=createRaid(id,55),add=(n,role,squad)=>joinRaid(r,{id:n,send(){}},'Local'+n,{role,squad});
 const a=add(1,'scav','local'),b=add(2,'scav','local'),c=add(3,'pmc');
 assert(inside(a.actor)&&inside(b.actor)&&!c.actor.sector);
 assert.equal(a.spawnId,b.spawnId);assert.equal(a.exits,b.exits);
 if(s){
 const xAxis=s.axis==='x',axis=s.axis;
 const clear=all.open.find(i=>i<all.n&&(xAxis?i%m.w:Math.floor(i/m.w))===s.edge-1&&[1,2,3].every(n=>all.walk[i+n*(xAxis?1:m.w)]));
 assert(clear,id+' crossing');
 for(const p of [a,c]){
   Object.assign(p.actor,{x:clear%m.w+.5,y:Math.floor(clear/m.w)+.5,z:0});
   const cmd={...emptyCommand(1,xAxis?0:Math.PI/2),mx:+xAxis,my:+!xAxis};
   for(let i=0;i<26;i++)stepActor(p.actor,cmd,m.grid);
 }
 assert(a.actor[axis]>s.edge&&c.actor[axis]>s.edge,id+' crossing');
 stepBorder(r);
 assert(a.actor.perimeter?.sector&&!a.actor.perimeter.hit&&!c.actor.perimeter,id+' warning');
 a.actor[axis]=s.edge-.5; r.world.tick++;stepBorder(r);
 assert(a.actor.alive&&!a.actor.perimeter,id+' retreat');
 a.actor[axis]=s.edge+.4;stepBorder(r);
 r.world.tick+=Math.ceil(1.2*SIM.HZ);stepBorder(r);
 assert(a.actor.perimeter.hit&&a.actor.alive,id+' first hit');
 a.actor[axis]=s.edge-.5;r.world.tick+=3*SIM.HZ;stepBorder(r);
 assert(a.actor.alive&&!a.actor.perimeter&&c.actor.alive,id+' retreat after hit');
 for(const kind of ['airlift','drop','outage','convoy','hold']){
   startIncident(r,{kind,seed:123,at:0,until:60},()=>null);
   assert(inSector(s,r.incident.point),id+' '+kind);
 }
 for(const [p,rush] of [[a,false],[b,true]]){
   p.actor[axis]=s.edge+.2;stepBorder(r);
   if(rush)p.actor[axis]=s.edge+4;else r.world.tick+=Math.ceil(SIM.HZ*1.2);
   stepBorder(r);
   if(rush)p.actor[axis]=s.edge+8;else r.world.tick+=Math.ceil(SIM.HZ*1.2);
   stepBorder(r);
   assert(!p.actor.alive&&p.actor.killer?.border==='sector',id+' lethal crossing');
   assert(c.actor.alive&&!c.actor.perimeter,id+' contractor immunity');
 }
 }else assert(!a.actor.sector&&!b.actor.sector);
 const profile={scav:{quests:{}}};
 for(const q of SCAV_QUESTS){
   const st=profile.scav.quests[q.id]={s:'active',g:q.goals.map(()=>0)};
   q.goals.forEach((g,i)=>{
     if(g.map!==id||!['visit','extract'].includes(g.do))return;
     const held=[];
     progress(profile,g.do,{map:id,zone:g.zone,via:g.via},held,'scav');
     if(g.do==='visit'){assert(!st.g[i]);settleHeld(profile,held);}
     assert(st.g[i],q.name);
   });
 }
 console.log(id,Math.round(fraction*100)+'%',starts.length,'starts',targets.length,'visits',boxes.length,'search points');
}
