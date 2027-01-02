import assert from 'node:assert/strict';
import {THREE as T,U,surface,matte} from '../client/render/surface.js';
import {humidity,cloudPhase,cloudVolume,cloudShade,cloudLight} from '../client/render/cloudVolume.js';

const field=humidity();
assert(field.isData3DTexture);
assert.equal(field.image.data.length,64*64*32);
assert.equal(field.wrapR,T.RepeatWrapping);
assert.deepEqual(field.image.data,humidity().image.data);
assert.notDeepEqual(field.image.data.slice(0,4096),field.image.data.slice(4096,8192));
const phase=(day,time,region=1)=>cloudPhase(new T.Vector3(),day,time,region).toArray();
function distance(a,b){
  return Math.max(...a.map((v,i)=>Math.abs(v-b[i]-Math.round(v-b[i]))));
}
for(const day of [0,185,364]){
  const next=phase((day+1)%365,0);
  assert(distance(phase(day,1440),next)<1e-9);
  assert(distance(phase(day,1439.99),next)<.001);
}
assert(distance(phase(185,780),phase(185,781))>.02);
assert(distance(phase(185,780),phase(185,780,2))>.1);

for(const mobile of [true,false]){
  const update=cloudVolume(mobile),before={},sky={day:185};
  let draws=0,current=before;
  const gl={
    getRenderTarget:()=>current,setRenderTarget:t=>current=t,
    render(scene){
      draws++;
      assert.equal(current.width,mobile?80:128);
      assert.equal(current.texture.wrapS,T.RepeatWrapping);
      const mat=scene.children[0].material;
      assert.equal(mat.defines.STEPS,mobile?8:12);
      assert(mat.uniforms.field.value.isData3DTexture);
      assert.equal(mat.uniforms.cover.value,U.uSky.value.x);
    }
  };
  const frame=(c=sky,time=790)=>update(gl,U,c,time,[-18,25,6]);
  U.uSky.value.x=.45;
  frame(null);
  assert.equal(U.uCloudLight.value.z,0);
  assert.equal(draws,0);
  frame();frame();
  assert.equal(draws,1);
  assert.equal(current,before);
  assert(Math.abs(U.uCloudLight.value.x+18/33)<1e-7);
  assert.equal(U.uCloudLight.value.z,1);
  U.uSky.value.x=.95;
  frame();
  frame(sky,791);
  assert.equal(draws,3);
  frame(null);frame(sky,791);
  assert.equal(draws,4);
  frame(null);
}
for(const options of [{ground:{}},{country:2},{rim:true},{roof:1},{grime:true}]){
  const shader={...T.ShaderLib.standard,uniforms:{}};
  surface(matte(),options).onBeforeCompile(shader);
  assert.equal(shader.uniforms.uCloudMap,U.uCloudMap);
  assert(shader.fragmentShader.includes(cloudLight));
  assert(shader.fragmentShader.includes(cloudShade));
}
assert(cloudShade.includes('open*uCloudLight.z'));
assert.doesNotMatch(cloudLight+cloudShade,/uVis|uMe|uFocus|gl_FragCoord|discard/);
console.log('3D field, calendar wrap, draw reuse, day/night projection and five material hooks passed');
