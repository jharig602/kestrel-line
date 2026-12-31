import assert from 'node:assert/strict';
import {surface,matte,THREE} from '../client/render/surface.js';
import {waterMotion,waterShadows} from '../client/render/waterMotion.js';
import {waterShader} from '../client/render/surfaceDetail.js';

function compile(options){
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  surface(matte(),options).onBeforeCompile(shader);
  return shader.fragmentShader;
}
const src=compile({country:2,glint:true});
const start=src.indexOf(waterMotion),end=src.indexOf('#elif COUNTRY == 3',start);
assert(start>0 && end>start);
const water=src.slice(start,end);
assert(water.includes(waterShader));
// One clock for the procedural ripples, weir wake and both water swatches.
// A second time offset can make the texture move against the river current.
assert.equal(water.match(/\buTime\b/g)?.length,1);
assert(water.includes('reach-vec2(0.,speed*uTime)'));
assert.equal(water.match(/swatch\(2\.,.*flow/g)?.length,2);
assert(water.includes('swatch(3.,p*.33+refraction'));
assert(water.includes('lakeTone,.76*rippleStrength'));
assert(water.includes('spray*smoothstep'));
assert(!/uVis|\bdiscard\b|sight\(|texture2D\(uLamp/.test(water));

const rates=[...waterMotion.matchAll(/speed=([.\d]+)/g)].map(m=>Number(m[1]));
const [crossing,mill,tributary,port,pool]=rates;
assert(crossing>.3 && mill>crossing && tributary<crossing && tributary>port);
assert(pool>0 && pool*8<port && port*4<crossing);
const [,dry,wet]=water.match(/float water=smoothstep\(([.\d]+),([.\d]+),depth\)/);
assert(+wet-Number(dry)>.9);
assert(water.includes('smoothstep(0.,.34,vFaceUV.x)')); // exact zero on dry land

// Only the sun receiver on the recessed pool gets a broader filter. Other
// lights, surveys, dry sheets, the Basic path and future unknown chunks fall back.
assert(src.includes('poolShadow( directionalShadowMap[ i ]'));
assert(src.includes('uRegionID!=6. || vW.y>-12. || vFaceUV.x<=.35 || uSurvey>.5'));
assert(src.includes('#define poolShadow getShadow'));
for(const options of [{country:1},{country:3},{ground:{}},{grime:true},{}])
  assert(!compile(options).includes('poolShadow('));
assert.equal(waterShadows('original','unrecognised'),'original');
console.log('Water • coherent currents, sheltered pools, fixed bed, bank transition and local Quarry filter passed');
