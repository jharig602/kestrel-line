import assert from 'node:assert/strict';
import {surface,matte,THREE} from '../client/render/surface.js';
import {garmentFold,garmentWeather} from '../client/render/wornFabric.js';

const mat=surface(matte(),{rim:true,fogged:false});
const s={...THREE.ShaderLib.standard,uniforms:{}};
mat.onBeforeCompile(s);
assert.equal(mat.defines.RIM,1);
assert(!mat.defines.FOGGED&&mat.depthTest&&mat.depthWrite&&!mat.transparent);
const f=s.fragmentShader;
assert(s.vertexShader.includes('vP = position; vKind = uv.x;'));
for(const snippet of [garmentFold,garmentWeather]){
  assert.equal(f.split(snippet).length,2);
  assert.doesNotMatch(snippet,/discard|uniform|gl_Frag|diffuseColor\.a|texture|swatch|uTime|uVis|vW\.|uMe|uFocus/);
}
const fabric=f.indexOf(garmentFold),light=f.indexOf(garmentWeather);
const rim=f.indexOf('#elif defined(RIM)');
assert(rim>=0 && rim<fabric && fabric<f.indexOf('#endif',fabric));
assert(f.indexOf('float knees=',rim)>rim && f.indexOf('float knees=',rim)<fabric);
assert(fabric<f.indexOf('roughnessFactor = max(kRough'));
assert(f.indexOf('float ambient=dot(outgoingLight')>fabric && f.indexOf('float ambient=dot(outgoingLight')<light);
assert(light<f.indexOf('outgoingLight*=1.-.76*darkReach'));
assert.match(garmentWeather,/dusting=open\*uSky\.w\*exposedKit/);
assert.match(garmentWeather,/exposedKit=\(clothFace\+wornGear\)\*shellTop\*smoothstep\(.*kFace\.y\)/);
assert.match(garmentWeather,/frost=.*min\(\.42,ambient\)/);
assert.doesNotMatch(garmentWeather,/uYear|uSettled/);

// Wide folds should survive gameplay zoom without shimmering at distance.
// Check the half-period cutoff in bind metres against the actual shader.
const freq=Number(garmentFold.match(/pleat=sin\(([.\d]+)\*bias/)[1]);
const [,lo,hi]=garmentFold.match(/smoothstep\(([.\d]+),([.\d]+),fwidth\(bias\)\)/);
assert(Number(lo)<1/20 && Number(hi)>1/20 && Number(hi)<=Math.PI/freq);

// The panel polish and cloth nap are bounded, including both end stops.
const [,base,range,nap,lift]=garmentFold.match(/kRough\+=shell\*\(([.\d]+)-([.\d]+)\*kitPolish\)\+([.\d]+)\*cloth\*\(([.\d]+)-kitPolish\)/);
for(const wear of [0,.5,1]){
  const gear=.34+Number(base)-range*wear;
  const cloth=.88+nap*(lift-wear);
  assert(gear>=.2&&gear<.5&&cloth>=.8&&cloth<1);
}
console.log('Skinned fabric, filtered pleats, roughness, shelter and light constraints passed');
