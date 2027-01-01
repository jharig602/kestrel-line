import { besides } from '../shared/world/furniture.js';
import assert from 'node:assert/strict';
import {mapIds,loadMap,standable} from '../shared/world/maps/index.js';
import {entriesFor} from '../shared/world/sector.js';
import {navFor,findPath,indexOf} from '../shared/world/nav.js';
import {makeRng} from '../shared/core/rng.js';
import {assignments,forestPosts} from '../server/longRoutes.js';
import {createRaid,joinRaid} from '../server/raid.js';
import {circleFits,lineOfSight} from '../shared/sim/grid.js';
import {MAT,isSolid,isOpaque,LEGEND,material} from '../shared/sim/materials.js';
import {BODY} from '../shared/tuning.js';
import {Builder} from '../client/render/surface.js';
import {coverModel} from '../client/render/arrivalCover.js';
import {landmark} from '../client/render/marks.js';

let starts=0,links=0,exits=0,pairs=0,models=0,players=0,boxes=0,bushes=0;
function geometry(q,draw){
 const b=new Builder();draw(b,q);
 assert(b.p.length>0&&b.p.every(Number.isFinite)&&b.n.every(Number.isFinite),q.kind);
 let l=Infinity,r=-Infinity,t=Infinity,d=-Infinity;
 for(let i=0;i<b.p.length;i+=3){
  if(b.p[i+1]>1.85)continue;
  l=Math.min(l,b.p[i]);r=Math.max(r,b.p[i]);t=Math.min(t,b.p[i+2]);d=Math.max(d,b.p[i+2]);
 }
 const error=[q.x-l,r-q.x-q.w,q.y-t,d-q.y-q.h];
 assert(error.every(e=>e<.12&&e>-.52),q.kind+' footprint '+error);
 models++;
}
for(const id of mapIds()){
 const m=loadMap(id),n=navFor(m),grid=m.grid;
 const at=(x,y)=>indexOf(n,x,y,0),open=(x,y)=>n.main[at(x,y)]&&circleFits(grid,x,y,BODY.RADIUS);
 assert.equal(new Set(m.spawns.map(v=>v.name)).size,6);
 if(id!=='tunnels'&&id!=='tram'){
  assert(m.land.brush.length>0);
  for(const {x,y} of m.land.brush){
   for(let j=-12;j<=12;j++){
    assert(circleFits(grid,x+j/10,y,BODY.RADIUS));
    assert(circleFits(grid,x,y+j/10,BODY.RADIUS));
   }
   assert([...m.spawns,...m.extracts].every(q=>Math.hypot(x-q.x,y-q.y)>4));
   bushes++;
  }
  // A player can move beside a tree in the space previously blocked
  // by the square tile. Running through the trunk remains impossible.
  const i=grid.cells.findIndex((c,i)=>c===MAT.TREE&&grid.cells[i+1]===MAT.OPEN);
  assert(i>=0);
  const x=i%m.w+.5,y=Math.floor(i/m.w)+.5;
  assert(circleFits(grid,x+.62,y,BODY.RADIUS)&&!circleFits(grid,x+.3,y,BODY.RADIUS));
 }
 if(id==='blackpine')for(let seed=0;seed<64;seed++){
  const patrol=forestPosts(m,m.posts,makeRng(seed));
  for(const t of patrol)for(const s of m.spawns){
   const d=Math.hypot(s.x-t.x,s.y-t.y);
   assert(d>=29);
   if(d<75)for(const [u,v] of [[0,0],[-1,0],[1,0],[0,1],[0,-1]])
    assert(!lineOfSight(grid,t.x,t.y,s.x+u,s.y+v),'exposed formation');
  }
 }
 for(const [i,j] of n.links){
  assert(n.walk[i]&&n.walk[j]&&n.links.get(j)===i,id+' stair '+i);links++;
 }
 for(const q of m.land.cover){
  geometry(q,coverModel);
  for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++){
   const i=at(x,y),c=grid.cells[i];
   assert.equal(c,LEGEND[q.material],id+' '+q.kind);
   assert(m.land.coverCells[i]&&isSolid(c)&&isOpaque(c)&&material(c).stop>0&&!n.walk[i]);
  }
  if(q.start<0)continue;
  const s=m.spawns[q.start],u=q.x+q.w/2,v=q.y+q.h/2;
  assert(Math.hypot(u-s.x,v-s.y)<6);
  // A casualty and a teammate on the near side of the same opaque object.
  const a=q.x>s.x?q.x-.5:q.x+q.w+.5,far=q.x>s.x?q.x+q.w+.5:q.x-.5;
  assert(open(a,v)&&!lineOfSight(grid,a,v,far,v),id+' shelter '+q.kind);
  assert([1,-1,m.w,-m.w].some(d=>n.main[at(a,v)+d]),'revive access');
 }
 for(const s of m.spawns){
  starts++;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)assert(open(s.x+i,s.y+j),id+' '+s.name);
  assert(![...m.posts,...m.land.hides].some(t=>!t.z&&lineOfSight(grid,s.x,s.y,t.x,t.y)&&Math.hypot(s.x-t.x,s.y-t.y)<75),s.name+' guard');
  // Check every single-cell cut near the insertion without changing
  // the shared map or the navigation cache.
  const origin=at(s.x,s.y);
  for(let u=-6;u<=6;u++)for(let v=-6;v<=6;v++){
   const cut=origin+u+v*m.w;
   if(cut===origin||!n.main[cut])continue;
   const seen=new Set([origin]);
   for(const cur of seen){
    if(seen.size>=160)break;
    for(const d of [1,-1,m.w,-m.w])if(n.main[cur+d]&&cur+d!==cut)seen.add(cur+d);
   }
   assert(seen.size>=160,id+' isolated '+s.name+' at '+cut);
  }
  const distinct=new Map();
  for(const role of ['pmc','scav'])if(entriesFor(m,role).includes(s))for(let seed=0;seed<256;seed++){
   for(const e of assignments(m,s.x,s.y,seed,role))distinct.set(e.name,e);
  }
  for(const e of distinct.values()){assert(findPath(n,s,e),s.name+' to '+e.name);pairs++}
  const raid=createRaid(id,7,{populate:false});
  // Restrict this test raid alone to this insertion. Exercise real squad placement.
  raid.map={...raid.map,spawns:[s]};
  const party=[];
  for(let i=0;i<5;i++){
   const p=joinRaid(raid,{id:i+1,rtt:40,send(){},close(){}},'tester'+i,{squad:'audit'});
   assert.equal(p.spawnId,s.id);
   const a=p.actor;
   assert(open(a.x,a.y)&&party.every(o=>Math.hypot(o.x-a.x,o.y-a.y)>=2*BODY.RADIUS));
   party.push(a);players++;
  }
 }
 // Verify the full cross product as well as exits assigned in the sample.
 for(const s of m.spawns)for(const e of m.extracts)assert(findPath(n,s,e),id+' '+s.name+' to '+e.name);
 for(const e of m.extracts){assert(standable(m,e.x,e.y,e.z||0));exits++}
 for(const c of m.containers){
  assert(besides(c).some(([x,y])=>n.main[indexOf(n,x,y,c.z)]));boxes++;
 }
 if(id==='freight')for(const x of [28,57]){
  for(let j=12;j<15;j++){
   assert(!open(x+.5,j+.5)&&!open(x+5.5,j+.5));
   for(let i=1;i<=4;i++)assert(open(x+i+.5,j+.5));
  }
 }
 if(id==='mill')for(const q of m.marks)if(['reels','press','awning','davit','float'].includes(q.kind))geometry(q,landmark);
 if(id==='resort'){
  const g=m.floors[1].walls;
  for(let i=0;i<=20;i++)for(const x of [99.5,100.5])assert(circleFits(g,x,43.5+i/10,BODY.RADIUS));
 }
 if(id==='tunnels'){
  for(const y of [121,122,126,127])for(let x=180.5;x<185;x+=.1)assert(open(x,y+.5));
  for(const y of [123,124,125])assert(!open(182.5,y+.5));
  const seen=new Set([at(185,123)]),blocked=at(182,127);
  for(const i of seen)for(const d of [-1,1,-m.w,m.w])if(n.walk[i+d]&&i+d!==blocked)seen.add(i+d);
  assert(seen.has(at(148,86)),'South Line cut');
 }
 console.log(id,'OK');
}
assert.deepEqual([starts,players,links,exits,pairs,boxes],[60,300,278,61,309,851]);
console.log({starts,players,links,exits,pairs,boxes,models,bushes});
