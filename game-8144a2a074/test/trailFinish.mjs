import assert from 'node:assert/strict';
import {trailFinish} from '../client/render/trailFinish.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
function capture(points,r,ice){
 let n=0;
 const marks=[];
 const ctx=new Proxy({}, {get:(o,method)=>(...args)=>{
  if(method==='save')n++;
  if(method==='restore')n--;
  assert(n>=0 && args.every(a=>typeof a!=='number'||Number.isFinite(a)));
  if(method==='fillRect'||method==='moveTo'){
   assert(Math.abs(args[1])<=Math.max(.27,r));
   marks.push([method,...args,method==='fillRect'?o.fillStyle:o.strokeStyle]);
  }
 }});
 trailFinish(ctx,points,r,ice);assert.equal(n,0);return marks;
}
assert.deepEqual(capture([[1,1],[1,1],[2,2]],2,true),[]);
const path=[[8,1],[21,32],[16,57]];
const a=capture(path,2.4,false),b=capture(path,2.4,true);
assert.deepEqual(a.map(t=>t.slice(0,-1)),b.map(t=>t.slice(0,-1)));
assert.notDeepEqual(a,b);
let n=0,total=0;
for(const id of mapIds()){
 const map=loadMap(id);
 for(const {points,kind,r} of map.land?.lines??[]){
  if(kind!=='trail')continue;
  const ice=id==='resort'||id==='relay';
  const marks=capture(points,r,ice);
  assert.deepEqual(marks,capture(points,r,ice));
  total+=marks.length;n++;
 }
}
assert(n>0 && total>0);console.log('Deterministic track wear checked on',n,'trail routes and',total,'marks');
