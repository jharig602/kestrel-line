import assert from 'node:assert/strict';
import {THREE as T,U} from '../client/render/surface.js';
import {initPeople,makePerson} from '../client/render/people.js';
import {bootSteps} from '../client/render/bootSteps.js';

initPeople([0]);
const p=makePerson(new T.Scene(),[0,'player','carbine-line',null,null,null,null,1,[],3],{me:true});
const scene=new T.Scene(),steps=bootSteps(scene,false,null),marks=scene.children[0];
// Three compiles even an empty mesh. The colour attribute must already
// exist before the first footprint or the first frame fails to link.
const small=new T.Scene();
bootSteps(small,true,null);
for(const mesh of [marks,small.children[0]]){
  assert.equal(mesh.count,0);
  assert.equal(mesh.instanceColor?.itemSize,3);
  assert.equal(mesh.instanceColor.count,mesh.instanceMatrix.count);
}
const w=64,h=32,deck=new Uint8Array(w*h).fill(1),surface=new Uint8Array(w*h);
const m={w,h,id:'mill',light:'dusk',floors:[{w,h,deck,surface,walls:{cells:new Uint8Array(w*h)}}]};
const a={x:18,y:12,z:0,vx:2.6,vy:0,aim:0,stance:2,alive:true,perception:2};
const field=new Uint8Array(w*h*4);
for(let i=0;i<field.length;i+=4)field[i]=140;
U.uReflection.value={image:{data:field}};
U.uSky.value.set(0,0,0,0);
U.uClimate.value.set(.68,14,0,1);U.uYear.value.z=0;U.uSettled.value.set(0,0);
const pos=new Float32Array(90),col=new Float32Array(120),size=new Float32Array(30);
const dt=1/60,seen=()=>true,point=new T.Vector3();
let local=true;
function frame(show=seen,skip=false){
  a.x+=a.vx*dt;p.update(a,dt,{ads:true});
  if(!skip)steps.contact(p,a,local,false,dt);
  return steps.write(0,dt,0,show,pos,col,size);
}
function travel(n=80){
  steps.reset(m);a.x=18;
  let spray=0;
  for(let i=0;i<n;i++)spray+=frame();
  return spray;
}
steps.reset(m);
let last;
for(let i=0;i<90;i++){
  const old=marks.count;
  frame();
  if(old===marks.count)continue;
  const x=marks.instanceMatrix.array[16*old+12],z=marks.instanceMatrix.array[16*old+14];
  const foot=[6,9].find(i=>{
    const bone=p.mesh.skeleton.bones[i];bone.updateWorldMatrix(true,false);
    point.set(.047,-.055,0).applyMatrix4(bone.matrixWorld);
    return Math.hypot(point.x-x,point.z-z)<.002;
  });
  assert(foot&&foot!==last,'marks line up with alternating planted boots');
  last=foot;
}
assert(marks.count>2,'mud prints');
a.vx=0;const old=marks.count;
for(let i=0;i<30;i++)frame();
assert.equal(marks.count,old,'no stationary stamps');
a.x+=9;frame();assert.equal(marks.count,old,'no teleport stamps');
for(let i=0;i<200;i++)frame();
assert.equal(marks.count,0,'marks expire');
a.vx=-2.6;U.uClimate.value.x=0;
assert.equal(travel(),0,'dry ground');assert.equal(marks.count,0);
U.uSettled.value.y=.86;
assert(travel()>0&&marks.count>2,'reversing in settled snow');
assert(marks.instanceColor.array[0]>marks.instanceColor.array[2],'cool pressed snow');
U.uSettled.value.set(.9,0);surface.fill(1);
assert(travel()>0,'road splash');assert.equal(marks.count,0);
field.fill(0);assert.equal(travel(),0,'dry pavement');
surface.fill(3);U.uSettled.value.set(0,.8);assert.equal(travel(),0,'indoors');
surface.fill(0);deck.fill(0);assert.equal(travel(),0,'no deck');deck.fill(1);
local=false;
assert(travel()>0&&marks.count===0,'remote spray only');
let during=0;
for(let j=0;j<40&&!during;j++)during=frame();
assert(during>0);
assert.equal(frame(seen,true),0,'disappearing actor clears spray immediately');
for(let j=0;j<50;j++)assert.equal(frame(()=>false),0,'occlusion');
a.perception=1;assert.equal(travel(),0,'sensed actor');
a.perception=2;a.stance=0;assert.equal(travel(),0,'prone actor');
local=true;a.stance=2;a.vx=5.2;travel(410);
assert(marks.count>10&&marks.count<=26,'bounded sprint trail');
steps.write(0,dt,1,seen,pos,col,size);
assert.equal(marks.count,0,'floor change clears trails');
console.log('Grounded boot contact, weather, shelter, mark lifetime and visibility checks passed.');
