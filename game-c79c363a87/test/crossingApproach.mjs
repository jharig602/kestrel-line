import assert from 'node:assert/strict';
import {lanePaint} from '../client/render/lanePaint.js';
import {seasonGround} from '../client/render/yearSurface.js';
import {groundStudy} from '../client/render/surfaceStudy.js';

const map={id:'checkpoint',w:240,h:144,fittings:[],floors:[{walls:{cells:[]}}],
  land:{lines:[{kind:'road',r:4,points:[[0,72],[110,72]]},{kind:'rail',r:2,points:[[117,5],[165,6]]}]}};
const before=structuredClone(map),approach=[],plaza=[];
let path=[],rectangles=[],clips=[],stack=[];
const g=new Proxy({
  beginPath(){path=[];rectangles=[]},
  moveTo(x,y){path.push([x,y])},lineTo(x,y){path.push([x,y])},
  save(){stack.push(clips)},restore(){clips=stack.pop()},
  rect(...r){rectangles.push(r)},clip(){clips=rectangles},
  stroke(){
    if(path[0]?.[0]===.5 && this.lineWidth===.137)assert.equal(clips[0][2],105);
    if(path.at(-1)?.[0]===134 && path.length>4)approach.push(path);
    if(path.length===129){
      assert.deepEqual(clips,[[134,0,106,144]]);
      plaza.push(path);
    }
  }
},{get:(target,key)=>target[key]??(()=>{})});
lanePaint(g,map,1);
assert.equal(stack.length,0);
assert.deepEqual(map,before);
assert.equal(approach.length,9);assert.equal(plaza.length,9);
const counts=new Set();
for(let x=105;x<=134;x++){
  const ys=approach.flatMap(path=>path.filter(p=>p[0]===x).map(p=>p[1]));
  counts.add(ys.length-1);
  if(x===105)assert.deepEqual(ys,[69.35,72.5,75.65]);
  if(x===134)assert(ys.every((y,j)=>Math.abs(y-plaza[j][28][1])<1e-8));
  for(let j=1;j<ys.length;j++)assert(ys[j]-ys[j-1]>=2.65,'narrow lane at '+x);
}
assert.deepEqual([...counts],[2,4,6,8]);
for(const source of [groundStudy,seasonGround]){
  assert(source.includes('entry?(p.x-105.)/29.:(234.-p.x)/22.'));
  assert(source.includes('mix(entry?72.5:72.,68.5,u)'));
  assert(source.includes('mix(entry?3.15:.85,4.,u)'));
}
console.log('Crossing bridge to plaza: 2, 4, 6, 8 lanes. Edge stripes join, seasonal tracks aligned.');
