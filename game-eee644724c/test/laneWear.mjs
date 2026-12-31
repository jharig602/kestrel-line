import assert from 'node:assert/strict';
import {roadPaint} from '../client/render/roadwork.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {groundCells} from '../client/render/level.js';
import {LAYER} from '../client/render/materials.js';
import {roadLayout} from '../client/render/roadLayout.js';
import {roadBed,laneWear} from '../client/render/laneWear.js';

function capture(lines,id){
  let depth=0;
  const marks=[];
  const g=new Proxy({}, {get:(o,k)=>(...args)=>{
    if(k==='save')depth++;
    if(k==='restore')depth--;
    assert(depth>=0);
    if(k==='setLineDash')return;
    assert(args.every(Number.isFinite));
    if(['fillRect','stroke','fill','lineTo'].includes(k))marks.push([k,...args,o.strokeStyle,o.fillStyle]);
  }});
  laneWear(g,lines,id);
  assert.equal(depth,0);
  return marks;
}
let count=0;
for(const id of mapIds()){
  const map=loadMap(id);
  const f=map.floors[0],source=f.surface.slice(),walls=f.walls.cells.slice();
  const lines=roadLayout(map),saved=structuredClone(lines);
  const {base}=groundCells(map,0),before=base.slice();
  roadBed(map,0,base,LAYER);
  for(let i=0;i<base.length;i++){
    if(before[i]===base[i])continue;
    assert(f.openAir[i]);
    assert.equal(base[i],LAYER.road);
    if(id==='freight')assert.equal(before[i],LAYER.metal);
    else{
      assert.equal(id,'quarry');
      assert.equal(before[i],LAYER.rock);
      assert(i%f.w>=100&&i%f.w<=104&&Math.floor(i/f.w)>=35&&Math.floor(i/f.w)<=42);
    }
    count++;
  }
  if(id==='freight')assert.equal(base[77*f.w+48],LAYER.road);
  if(id==='quarry')assert.equal(base[39*f.w+102],LAYER.road);
  const upper=before.slice();
  roadBed(map,1,upper,LAYER);
  assert.deepEqual(upper,before);
  const marks=capture(lines,id);
  assert.deepEqual(marks,capture(lines,id));
  assert(marks.length<10000);
  if(lines.some(l=>l.kind==='road'))assert(marks.length);
  assert.deepEqual(lines,saved);
  assert.deepEqual(f.surface,source);
  assert.deepEqual(f.walls.cells,walls);
}
assert(count>0);
assert.deepEqual(capture([{points:[[0,0],[0,0]],kind:'road',r:4}],'mill'),[]);
assert.deepEqual(capture([{points:[[0,0],[60,0]],kind:'road',r:4,neck:[30,0,1,2,60]}],'mill'),[]);
console.log('Road wear deterministic and survey intact across all districts. Refined',count,'outdoor texture cells.');

// A remote street cannot affect the trail. The crossing street and the
// street beside the widest wash still need clip masks, as do chart dashes.
const path=globalThis.Path2D;
try{
  globalThis.Path2D=class{moveTo(){}lineTo(){}arc(){}rect(){}closePath(){}};
  const clips=(chart,hasDrive)=>{
    let masks=0;
    const ctx=new Proxy({clip(){masks++},createLinearGradient(){return {addColorStop(){}}}}, {get:(o,k)=>o[k]??(()=>{})});
    const lines=[35,54,85].map(x=>({points:[[x,1],[x,60]],kind:'road',r:3}));
    if(hasDrive)lines.push({kind:'drive',r:3,points:[[30,28],[50,28]]});
    roadPaint(ctx,{id:'mill',w:100,h:80,land:{lines}},32,chart);
    return masks;
  };
  assert.equal(clips(false,false),0);
  assert.equal(clips(false,true),2);
  assert.equal(clips(true,true),8);
}finally{
  if(path===undefined)delete globalThis.Path2D;
  else globalThis.Path2D=path;
}
