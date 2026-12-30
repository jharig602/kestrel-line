import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {navFor,findPath} from '../shared/world/nav.js';
import {flights,landing} from '../shared/world/flights.js';
import {makeActor} from '../shared/sim/actor.js';
import {makeWorld,addActor,stepWorld,removeActor} from '../shared/sim/world.js';
import {emptyCommand} from '../shared/sim/commands.js';
import {Builder} from '../client/render/surface.js';
import {fitting} from '../client/render/fittings.js';
import {refit,furniture} from '../client/render/specimen.js';

const missing=new Set(["chemist","stationer","bakehouse","post","dogrun","rectory","bookshop","weaver","bakeryRow","kilnRow","clockhouse","orchard","motorpool","dyer","hatter","stable","wool","posthouse","lodgeGate","toll","freightHouse","linden","warden","diesel","net","tackle","engine","engine-level-2","boatyard","distillery","luggage"]);
let turns=0,items=0;
function queue(m,path,count){
 const world=makeWorld({map:m}),next=new Map();
 // Stagger arrivals from the entry landing. Retire each actor once
 // clear of the second run, as if continuing along the hall.
 for(let t=0;t<350;t++){
  if(t%19===0&&t<19*count){
   const a=addActor(world,makeActor({...path[0],id:t+1}));
   next.set(a,1);
  }
  stepWorld(world,a=>{
   const p=path[next.get(a)],x=p.x-a.x,y=p.y-a.y,d=Math.hypot(x,y);
   return {...emptyCommand(t+1,Math.atan2(y,x)),mx:x/(d||1),my:y/(d||1)};
  });
  for(const [a,i] of next){
   const p=path[i];
   if(p.z!==a.z||Math.hypot(p.x-a.x,p.y-a.y)>.105)continue;
   if(i+1<path.length)next.set(a,i+1);
   else {next.delete(a);removeActor(world,a.id)}
  }
 }
 assert.equal(next.size,0,m.id+' '+JSON.stringify(path));
}
for(const id of mapIds()){
 const m=loadMap(id),nav=navFor(m),list=flights(m).list;
 const fittings=m.fittings.filter(f=>f.model);
 for(const q of m.zones){
  const models=fittings.filter(f=>f.venue===q.id).map(f=>f.model);
  if(missing.has(q.id)&&models.length>=2)missing.delete(q.id);
  if(id==='checkpoint'&&['orchard','weaver','linden','chemist'].includes(q.id)){
   const mid=q.id==='chemist'?6:5;
   for(let y=1;y<q.y1-q.y0;y++)for(let x=1;x<q.x1-q.x0;x++)
    if(x===mid||x===mid+1||y===4||y===5)assert(nav.main[q.x0+x+(q.y0+y)*m.w],q.id+' lane '+x+','+y);
  }
 }
 for(const f of fittings){
  items++;
  const b=new Builder();b.profile=furniture[f.kind];fitting(b,f,id);refit(b,0,b.profile);
  assert(b.p.length>0);
  for(let i=0;i<b.p.length;i+=3){
   const x=b.p[i],h=b.p[i+1],y=b.p[i+2];
   assert(x>=f.x-.001&&x<=f.x+f.w+.001&&y>=f.y-.001&&y<=f.y+f.h+.001&&h>=-.001&&Number.isFinite(h),f.model);
  }
 }
 for(const a of list){
  const run=m.land.returnRuns?.[a.lo+':'+a.mid];
  if(!run)continue;
  const b=list.find(q=>q.lo===a.hi&&q.dx===-a.dx&&q.dy===-a.dy&&Math.hypot(a.x-q.x,a.y-q.y)===1);
  if(!b)continue;
  turns++;
  assert((a.x-b.x)*a.dx+(a.y-b.y)*a.dy===0);
  for(const c of [a,b])for(const d of [2,3])assert(nav.main[c.mid+d*a.stride+a.hi*nav.n]);
  const path=[landing(a,a.lo),landing(a,a.hi),landing(b,b.lo),landing(b,b.hi)];
  assert.equal(findPath(nav,path[1],path[2]).length,2);
  queue(m,path,5);queue(m,path.reverse(),3);
 }
}
assert.equal(missing.size,0,[...missing].join());
assert.equal(turns,22);
console.log(items,'fittings,',turns,'return stairs passed');
