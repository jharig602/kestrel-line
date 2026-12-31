import assert from 'node:assert/strict';
import { makePowder,powderType } from '../client/render/powder.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { MAT } from '../shared/sim/materials.js';
const p={x:3.5,y:1.35,z:3.5}, cells=new Uint8Array(100);
const level={map:{floors:[{w:10,h:10,walls:{w:10,h:10,cells}}]},floors:[{lamp:{value:{image:{width:1,height:1,data:new Uint8Array(4)}}}}]};
const pos=new Float32Array(360),col=new Float32Array(480),size=new Float32Array(120);
const powder=makePowder(pos,col,size,false), pistol=WEAPONS['pistol-mk3'],shotgun=WEAPONS['shotgun-farm'];
const write=(dt,z=0,visible=()=>true,n=0)=>powder.write(n,dt,z,6,.4,0,visible);
function fire(def,quiet=false) {
  powder.reset(level);powder.emit(p,0,0,def,quiet);
  assert.equal(write(.16),3);
  return {width:size[0],alpha:-col[3],x:pos[0]};
}
for (const def of Object.values(WEAPONS)) {
  assert.notEqual(powderType(def),'distant');
  const {width,alpha}=fire(def);assert(width>0 && alpha>0 && alpha<.22);
}
const small=fire(pistol),wide=fire(shotgun),soft=fire(shotgun,true);
assert(wide.width>small.width && soft.alpha<wide.alpha && soft.x<wide.x);
level.floors[0].lamp.value.image.data[3]=255;
assert(fire(pistol).x<small.x);
assert.equal(write(3),0);
for(let i=0;i<8;i++)powder.emit(p,0,0,undefined,false,true);
assert.equal(write(.12),3);assert.equal(write(.01,0,()=>false),0);
fire(pistol);assert.equal(write(.08,1),0);
fire(pistol);powder.reset(level);assert.equal(write(.06),0);
cells[34]=MAT.BRICK;powder.emit(p,0,0,shotgun);
assert(write(.22)<3);cells[34]=0;
for(const mobile of [false,true]) {
  const pool=makePowder(pos,col,size,mobile);pool.reset(level);
  for(let i=0;i<200;i++)pool.emit(p,0,0,pistol);
  assert.equal(pool.write(0,.016,0,1,0,0),mobile?32:96);
  assert.equal(pool.write(119,.016,0,1,0,0),120);
  assert(pos.every(Number.isFinite)&&col.every(Number.isFinite));
}
console.log('Powder profiles, shelter, occlusion, pellets, floors, reset and particle budgets passed.',Object.keys(WEAPONS).length);
