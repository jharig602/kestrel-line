import assert from 'node:assert/strict';
import {matte,surface,THREE} from '../client/render/surface.js';
import {seasonGround} from '../client/render/yearSurface.js';
import {freshPowder} from '../client/render/freshPowder.js';

// Check the actual shader environment. The weather-only build has no
// snowFinish pass and uses a constant roughness for the seasonal pack.
const source=freshPowder.replace(/\/\/.*$/gm,'');
assert.doesNotMatch(source,/\b(?:texture\w*|swatch|stuff|uniform|discard|uTime|uStorm|uSky|gl_\w+|snowRough|uMe|fwidth|dFdx|dFdy)\b/);
assert.match(source,/#if \(defined\(GROUND\) && COUNTRY == 0\) \|\| COUNTRY == 1/);
assert.match(source,/uSettled\.y>0\. && outside>0\./);
assert.match(source,/uRegionID==5\..*p\.x>45\..*p\.x<76\..*p\.y>90\..*p\.y<107\./);
assert.match(source,/outside\*\(1\.-chalk\)/);
assert.match(source,/1\.-smoothstep\([^)]*kPool\)/);
assert.match(source,/float tyre=lane;/);
assert.match(source,/tyre=max\(tyre,plough\)/);
assert.match(source,/float shoulder=max\(verge,turf\)/);
assert.match(source,/mass\+hollow\+scoop.*\+.*shoulder/);
assert.match(source,/-\.14\*paving-\.33\*tyre/);
for(const target of ['a.rgb','kSlope','kRough','kPool'])assert(source.includes(target));

for(const options of [{ground:{}},{country:1}]){
  const program={...THREE.ShaderLib.standard,uniforms:{}};
  surface(matte(),options).onBeforeCompile(program);
  const src=program.fragmentShader;
  const offset=src.indexOf(seasonGround);
  assert(offset>0);
  const before=src.slice(0,offset);
  for(const input of ['verge','driftUV','driftLine','fineView','fleck','kFace','marks','ink'])
    assert(before.includes(input),input);
  const position=seasonGround.indexOf('kRough=mix(kRough');
  assert(position>=0);
  for(const input of ['outside','uStorey','lane','turf','seed','grain','vec4 snow'])
    assert(seasonGround.slice(0,position).includes(input),input);
  // This module may be checked before the parent inserts its hook.
  if(seasonGround.includes(freshPowder)){
    assert(seasonGround.indexOf(freshPowder)>position);
    assert.equal(src.split(freshPowder).length,2);
  }
}
console.log('Fresh powder uses the shared seasonal fields, fixed terrain masks and no extra samples.');
