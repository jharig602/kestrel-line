import assert from 'node:assert/strict';
import {THREE,U} from '../client/render/surface.js';
import {coldAir} from '../client/render/coldAir.js';

const head=new THREE.Bone();head.position.set(2,1.5,2);
const p={root:{visible:true},age:2,mesh:{skeleton:{bones:[null,null,head]}}};
const a={x:2,y:2,z:0,aim:0,alive:true,perception:2};
const f={w:8,h:8,surface:new Uint8Array(64),openAir:new Uint8Array(64).fill(1)};
const map={floors:[f]};
const dt=1/60;
const pos=new Float32Array(150),col=new Float32Array(200),size=new Float32Array(50);
for(const mobile of [false,true]){
  const air=coldAir(mobile);
  function run(visible=()=>true){
    let peak=0;
    air.reset(map);
    for(let i=0;i<90;i++){
      air.contact(p,a,false,dt);
      peak=Math.max(peak,air.write(0,dt,0,visible,pos,col,size));
    }
    return peak;
  }
  U.uClimate.value.set(0,-13,0,1);U.uStorm.value.y=6;
  assert.equal(run(),mobile?2:4);assert(p.chill>.8);
  assert(pos[0]>2&&pos[1]>1.5&&pos[2]>2);
  assert.equal(air.write(0,dt,0,()=>true,pos,col,size),0,'lost pose');
  assert.equal(run(()=>false),0,'obstructed');
  a.perception=1;assert.equal(run(),0,'sensed');a.perception=2;
  f.surface.fill(3);f.openAir.fill(0);assert.equal(run(),0,'indoors');f.openAir.fill(1);
  U.uSnowDrift.value.w=0;assert.equal(run(),0,'reduced motion');U.uSnowDrift.value.w=1;
  U.uClimate.value.y=9;assert.equal(run(),0,'warm');assert.equal(p.chill,0);
}
console.log('Cold condensation follows the head and wind only with a visible outdoor pose.');
