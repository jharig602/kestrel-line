import assert from 'node:assert/strict';
import {PROJECTS} from '../shared/data/projects.js';
import {stations} from '../client/render/shelterKit.js';
import {rooms} from '../client/render/shelterRooms.js';
import {joinery} from '../client/render/shelterJoinery.js';
import {expansion,originalLevels} from '../client/render/shelterExpansion.js';
import {makeRng} from '../shared/core/rng.js';

// Bounds in shelter coordinates. Boxes, lights and tubes sit on their base.
// Ellipsoids use radii, and bars span two end points.
function survey(parts) {
 const add=(x,y,z,w,h,d)=>{
  assert(w>0&&h>0&&d>0);
  parts.push([x-w/2,y,z-d/2,x+w/2,y+h,z+d/2]);
 };
 return {
  shine(){},light(){},lit:add,
  box(x,y,z,w,h,d,c,a=0){
   const s=Math.abs(Math.sin(a)),k=Math.abs(Math.cos(a));
   add(x,y,z,w*k+d*s,h,d*k+w*s);
  },
  tube:(x,y,z,r,h)=>add(x,y,z,r*2,h,r*2),
  round:(x,y,z,w,h,d)=>add(x,y-h,z,w*2,h*2,d*2),
  bar(a,b,w){
   assert(w>0&&a.some((v,k)=>v!==b[k]));
   parts.push([...a.map((v,i)=>Math.min(v,b[i])-w/2),...a.map((v,i)=>Math.max(v,b[i])+w/2)]);
  }
 };
}
function overlaps(a,b,tolerance){
 return [0,1,2].every(k=>Math.min(a[k+3],b[k+3])-Math.max(a[k],b[k])>tolerance);
}
const max=Object.freeze(Object.fromEntries(PROJECTS.map(s=>[s.id,5])));
const legacy=Object.freeze(originalLevels(max));
assert.deepEqual(originalLevels(legacy),legacy);
assert.equal(max.miner,5);
assert.equal(legacy.miner,3);
assert.equal(legacy.range,2);
assert.equal(legacy['rn-pockets'],3);
const fixed=[],kit=survey(fixed);
stations(kit,legacy);
rooms(kit,legacy,makeRng(711));
joinery(kit);
function capture(levels){
 const parts=[];
 expansion(survey(parts),Object.freeze(levels));
 return parts;
}
assert.deepEqual(capture(legacy),[]);
const previous=[],full=[];
stations(survey(previous),legacy);
stations(survey(full),max);
assert.equal(full.length,previous.length+capture(max).length);
// A neighbour may still have supply crates occupying the future machine
// bay. Survey all older stages with the project under test already mounted.
const signatures=new Set(),installed=[];
for(const {id} of PROJECTS){
 let prior=[];
 for(let level=legacy[id]+1;level<=5;level++){
  const geometry=capture({[id]:level});
  const label=id+' '+level;
  assert(geometry.length>prior.length,label);
  assert.deepEqual(geometry.slice(0,prior.length),prior,label);
  const signature=JSON.stringify(geometry.slice(prior.length));
  assert(!signatures.has(signature),label);
  signatures.add(signature);
  for(const p of geometry){
   assert(p.every(Number.isFinite),label);
   assert(p[0]>-11.8&&p[3]<11.8&&p[2]>-14.1&&p[5]<7.6&&p[4]<(id==='radio'?4.7:2.5),label);
   assert(!fixed.some(q=>q[4]>.06&&overlaps(p,q,.002)),label+' overlaps existing kit');
   assert(!installed.some(q=>overlaps(p,q,.002)),label+' overlaps another bay');
  }
  const floor=id.startsWith('rn-')?.672:id==='tub'?-.11:id==='range'||id==='coach'?-.46:0;
  if(id.startsWith('rn-'))for(const p of geometry){
   assert(p[0]>-8.23&&p[3]<-6.01&&p[2]>6.67&&p[5]<7.62&&p[1]>.65,label+' outside bench');
  }
  // Radio stages III and IV mount on the top of the original mast.
  const connected=new Set(geometry.filter(p=>p[1]<=floor+.035||
   (id==='radio'&&p[1]===3.171&&fixed.some(q=>overlaps(p,q,-.001)))));
  for(let size=-1;size!==connected.size;){
   size=connected.size;
   for(const p of geometry)if([...connected].some(q=>overlaps(p,q,-.003)))connected.add(p);
  }
  assert.equal(connected.size,geometry.length,label+' disconnected hardware');
  prior=geometry;
 }
 for(let tier=0;tier<=2;tier++){
  const neighbours=[];
  const orders=Object.fromEntries(PROJECTS.map(s=>[s.id,s.id===id?legacy[id]:tier]));
  stations(survey(neighbours),orders);
  for(const p of prior){
   const conflict=neighbours.find(q=>q[4]>.06&&overlaps(p,q,.002));
   assert(!conflict,id+' obstructs a neighbouring stage '+tier);
  }
 }
 installed.push(...prior);
}
// Every moving target keeps its plate and gains a lamp at V. Take the
// plate positions from the original kit so changes to lane spacing or
// stagger cannot silently leave the lighting behind.
function course(range){
 const plates=[],lamps=[],t=survey([]);
 const {round,lit}=t;
 t.round=(x,y,z,w,h,d,c,...rest)=>{
  if(c==='#272b30')plates.push([x,y,z]);
  round(x,y,z,w,h,d,c,...rest);
 };
 t.lit=(x,y,z,...args)=>{
  if(z<-8&&y>1.25&&y<1.5)lamps.push([x,y,z]);
  lit(x,y,z,...args);
 };
 stations(t,{range});
 return {plates,lamps};
}
const base=course(2),belt=course(4),wired=course(5);
assert.equal(base.plates.length,9);
assert.deepEqual(belt.plates,base.plates);
assert.deepEqual(wired.plates,base.plates);
assert.equal(belt.lamps.length,0);
assert.equal(wired.lamps.length,9);
for(const [x,y,z] of wired.plates){
 const above=wired.lamps.filter(([u,v,w])=>Math.abs(u-x)<.02&&Math.abs(w-z)<.12&&v-y>.35);
 assert.equal(above.length,1,'Each plate has its own overhead lamp');
}
assert.equal(signatures.size,62);
assert.equal(capture(max).length,installed.length);
assert(installed.length<1250);
console.log('19 stations, 5 Roughneck tracks, 62 added stages and',installed.length,'parts verified for clearance and support.');
