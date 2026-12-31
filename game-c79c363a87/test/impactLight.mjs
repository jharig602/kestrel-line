import assert from 'node:assert/strict';
import {THREE as T} from '../client/render/surface.js';
import {makeFx} from '../client/render/fx.js';
import {fogDiffusion} from '../client/render/impactLight.js';
import {EVENT} from '../shared/net/protocol.js';
import {MAT} from '../shared/sim/materials.js';

for(const weather of [[.04,0,0],[.18,0,0],[.32,.68,0],[.42,1,0],[.79,0,1]])
  assert.equal(fogDiffusion(...weather),0);
assert.equal(fogDiffusion(.96,0,0),1);
assert(fogDiffusion(.6,0,0)>0&&fogDiffusion(.6,0,0)<1);

function setup(scene,mobile){
  const old=globalThis.document;
  const ctx={beginPath(){},arc(){},ellipse(){},moveTo(){},lineTo(){},stroke(){},fill(){},fillRect(){},
    createRadialGradient(){return {addColorStop(){}};}};
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{return makeFx(scene,mobile);}
  finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
}
for(const mobile of [false,true]){
  const scene=new T.Scene(),fx=setup(scene,mobile),focus=new T.Vector3(3,1,4);
  const floors=[0,1].map(i=>({lamp:{value:{i}}}));
  const level={floors,map:{marks:[]},mood:{snow:0}};
  fx.setMap(level);
  const line=scene.children.find(o=>o.isInstancedMesh&&o.renderOrder===6);
  const blood=scene.children.find(o=>o.geometry?.attributes.born);
  const cloud=scene.children.find(o=>o.geometry?.attributes.cold);
  const {cold}=cloud.geometry.attributes;
  const frame=dt=>fx.update(dt,focus,360);
  const emit=(kind,params={})=>fx.event({kind,x:3,y:4,z:0,dir:1,...params},200);
  emit(EVENT.HIT,{practice:true,damage:40});
  assert.equal(blood.count,0);
  emit(EVENT.DEATH);
  assert.equal(blood.count,4);
  assert.equal(blood.material.blendSrc,T.ZeroFactor);
  assert.equal(blood.material.blendDst,T.SrcColorFactor);
  frame(70);
  const {born}=blood.geometry.attributes;
  assert.equal(born.getX(0),0);
  assert.equal(blood.material.uniforms.clock.value,70);
  for(let i=0;i<417;i++)fx.drip(3,4,0,false);
  assert.equal(blood.count,420);
  assert.equal(born.getX(0),70);
  assert.equal(born.getX(1),0);

  emit(EVENT.IMPACT,{mat:MAT.SHEET});
  emit(EVENT.IMPACT,{mat:MAT.SNOWBANK});
  emit(EVENT.SHOT,{x2:0,y2:8});
  frame(.016);
  assert.equal(cloud.material.uniforms.uLamp.value,floors[0].lamp.value);
  assert.equal(cloud.geometry.drawRange.count,16);
  for(let i=0;i<16;i++)assert.equal(cold.getX(i),i<7?0:1);
  const matrix=new T.Matrix4();
  for(const t of [0,.0425]){
    if(t)frame(t);
    assert.equal(line.count,1);
    line.getMatrixAt(0,matrix);
    const start=new T.Vector3(-.5,0,0).applyMatrix4(matrix);
    const end=new T.Vector3(.5,0,0).applyMatrix4(matrix);
    assert(end.distanceTo(new T.Vector3(0,1.32,8))<1.e-5);
    assert(Math.abs(start.distanceTo(end)-(t?3:5))<1.e-5);
  }
  fx.storey=1;
  frame(.043);
  assert.equal(line.count,0);
  assert.equal(cloud.material.uniforms.uLamp.value,floors[1].lamp.value);
  for(let i=0;i<100;i++)emit(EVENT.SHOT,{x2:6,y2:4,tracer:true});
  frame(.01);frame(.11);
  assert.equal(line.count,90);
  fx.setMap(level);
  assert.equal(line.count+blood.count+cloud.geometry.drawRange.count,0);
  assert.equal(blood.material.uniforms.clock.value,0);
}
console.log('Impact light, decal reuse, particle separation, fog and tracer bounds passed.');
