import assert from 'node:assert/strict';
import {driftFrame,weatherBounce,snowCrystals} from '../client/render/weatherFinish.js';
import {surface,matte,THREE,U} from '../client/render/surface.js';
const simulate=(hz,wind,gust=0,reduced=false)=>{
  const state=new THREE.Vector4(0,0,0,1);
  for(let i=0;i<hz*30;i++)driftFrame(state,1/hz,wind,gust,reduced);
  return state;
};
assert.deepEqual(simulate(30,0).toArray(),[0,0,0,1]);
assert.deepEqual(simulate(60,22,1,true).toArray(),[0,0,0,0]);
const gale=simulate(30,22),breeze=simulate(30,2);
assert(gale.z>breeze.z&&breeze.z>0&&gale.z<=1);
assert(gale.clone().sub(simulate(120,22)).length()<1e-9);
const before=gale.clone();
driftFrame(gale,300,22,1,false);
assert(gale.clone().sub(before).length()<.03);
driftFrame(gale,0,0,0,false);
assert.equal(gale.z,0);
for(const opts of [{glint:true,ground:{}},{glint:true,country:1},{glint:true,country:2},{glint:true,sway:true},{grime:true},{layer:3},{rim:true}]){
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  surface(matte(),opts).onBeforeCompile(shader);
  const src=shader.fragmentShader;
  assert.equal(shader.uniforms.uSnowDrift,U.uSnowDrift);
  assert(src.includes(snowCrystals)&&src.includes(weatherBounce));
  assert(src.indexOf('float kSnowMass=0.')<src.indexOf('kSnowMass=layer'));
  assert(src.indexOf('float grazing =')<src.indexOf(weatherBounce));
  assert(src.indexOf(weatherBounce)<src.indexOf(snowCrystals));
}
assert(!/texture|discard|uVis|gl_Frag/.test(weatherBounce));
assert(weatherBounce.includes('min(seen.r,seen.g)')&&weatherBounce.includes('!defined(RIM)'));
assert.equal(snowCrystals.match(/textureLod/g).length,2);
assert(!/gl_FragCoord|uTime|cameraPosition/.test(snowCrystals));
assert(snowCrystals.includes('kSnowMass*open*(1.-uSurvey)'));
assert(snowCrystals.indexOf('dFdx')<snowCrystals.indexOf('if(crystals'));
console.log('Wind drift cadence, shelter, seasonal cover, reduced motion, shared light and material hooks passed.');
