import assert from 'node:assert/strict';
import {STATIONS} from '../shared/data/traders.js';
import {games} from '../shared/data/diversions.js';
import {stations} from '../client/render/shelterKit.js';
import {prizes} from '../client/render/shelterPrizes.js';
import {readFileSync} from 'node:fs';
function capture(orders,awards=[]){
 const parts=[];
 const tools={};
 for(const k of ['box','tube','bar','round','shine','lit','flag','neon'])tools[k]=(...values)=>{
   assert(values.flat().every(x=>typeof x==='string'||Number.isFinite(x)),k);
   const xyz=[3,4,5];
   if(['box','lit','round'].includes(k))assert(xyz.every(i=>values[i]>0),k);
   if(k==='tube')assert(values[3]>0&&values[4]>0);
   if(k==='bar'||k==='neon')assert(values[2]>0&&values[0].some((x,j)=>values[1][j]!==x),k);
   parts.push(JSON.stringify([k,...values]));
 };
 stations(tools,Object.freeze({...orders}));
 prizes(tools,awards);
 return parts;
}
const source=readFileSync(new URL('../client/render/shelter.js',import.meta.url),'utf8');
const ids=STATIONS.map(s=>s.id);
const anchors=source.split('const anchors = {')[1].split('};')[0];
assert.deepEqual([...anchors.matchAll(/(\w+):\[/g)].map(m=>m[1]).sort(),[...ids,'arcade','corner'].sort());
const full=Object.fromEntries(STATIONS.map(s=>[s.id,s.cost.length]));
const seen=new Set();
let states=0;
for(const {id,cost} of STATIONS){
 const all=Array.from({length:cost.length+1},(_,level)=>capture({[id]:level}));
 const changing=all.map(row=>new Set(row));
 for(const [i,parts] of all.entries()){
   const unique=parts.filter(k=>changing.some(set=>!set.has(k)));
   assert(unique.length>0,id+' '+i);
   assert(!seen.has(unique.join('|')),id+' '+i);
   seen.add(unique.join('|'));states++;
 }
 assert.notDeepEqual(capture({...full,[id]:0}),capture(full));
}
const furnished=capture(full);
const displays=new Set();
for(const {id} of games){
 const extra=capture(full,[id]).slice(furnished.length);
 assert(extra.length>4,id);displays.add(extra.join('|'));
}
assert.equal(displays.size,games.length);
console.log(ids.length,'stations,',states,'individual states and',displays.size,'prize displays. Finite geometry and marker coverage passed.');
// One physical dressing bench serves all five Roughneck tracks. They share
// a map button but can each change without the Coat Rack being installed.
const {CORNER}=await import('../shared/data/projects.js');
const base=new Set(capture({}));
let steps=0;
for(const track of CORNER){
 const shapes=new Set();
 for(let n=1;n<=track.cost.length;n++){
  const additions=capture({[track.id]:n}).filter(x=>!base.has(x));
  assert(additions.length>0,track.id);
  for(const line of additions){
   const [k,x,y,z]=JSON.parse(line);
   for(const [a,b,c] of k==='bar'?[x,y]:[[x,y,z]]){
    assert(a>-8.23&&a< -6.01&&c>6.67&&c<7.62&&b>.65,[track.id,n,line]);
   }
  }
  shapes.add(additions.join('|'));steps++;
 }
 assert.equal(shapes.size,track.cost.length);
}
console.log('Roughneck gear bench',steps,'independent steps beside coat storage, clear of the hall.');
