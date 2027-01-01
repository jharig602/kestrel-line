import assert from 'node:assert/strict';
import { loadMap } from '../shared/world/maps/index.js';
import { getRail } from '../shared/world/maps/cordon.js';
import { LAYER } from '../client/render/materials.js';
import { groundCells } from '../client/render/level.js';
import { crossingBallast } from '../client/render/laneWear.js';
const map=loadMap('checkpoint'),f=map.floors[0],surface=f.surface.slice(),walls=f.walls.cells.slice();
const {base,snow}=groundCells(map,0),old=base.slice(),prior=snow.slice();
for(const [m,z] of [[map,1],[{...map,id:'freight'},0]]){
  crossingBallast(m,z,base,snow,LAYER);
  assert.deepEqual(base,old);assert.deepEqual(snow,prior);
}
crossingBallast(map,0,base,snow,LAYER);
let changed=0;
for(let i=0;i<base.length;i++){
  const x=i%f.w,y=Math.floor(i/f.w),d=Math.abs(y-getRail(x));
  if(base[i]!==old[i]||snow[i]!==prior[i]){
    assert(x>=117 && d<=3.1 && [1,4,5].includes(old[i]));
    assert(base[i]===1||base[i]===5);changed++;
  }
  if(x>=117 && d<2.06)assert.notEqual(base[i],LAYER.metal);
}
assert(changed>450);
const strip=Array.from({length:35},(_,j)=>snow[16*f.w+199+j]);
assert(new Set(strip).size>10);
assert.deepEqual(f.surface,surface);assert.deepEqual(f.walls.cells,walls);
console.log(changed,'rail bed cells smoothed, simulation, upper floors and other maps unchanged.');
