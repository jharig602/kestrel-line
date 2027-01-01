import assert from 'node:assert/strict';
import {stormAir,windSway} from '../client/render/stormAir.js';

// Weather can change the existing haze coefficient, never override visibility,
// cutaway alpha or lighting. Reuse the two cloud samples for all precipitation.
assert.doesNotMatch(stormAir,/discard|gl_Frag|uVis|texture2D\((?!uCloud,)|\b(?:c|v|seen|in_|lamp)\s*=/);
assert.equal(stormAir.match(/texture2D\(/g).length,2);
assert.match(stormAir,/if\(max\(uSky.z,uSky.w\)>.005\)\{[^}]*sheetAir[^}]*wakeAir/);
assert.match(stormAir,/\(1\.-in_\) \* \(1\.-uIn\) \* seen.g/);
assert.match(stormAir,/thick = mix\(thick,min\(\.8,densityAir\),reachAir\)/);
for(const layer of ['uFront.y','uFront.z','uFront.w'])assert.ok(stormAir.includes(layer));

// Check the onset against the host's 1.8–23 m depth ramp.
const [,start,end]=stormAir.match(/smoothstep\(([.\d]+),([.\d]+),weatherDepth\)/);
function reach(d){
  const t=Math.max(0,Math.min(1,(d-1.8)/(23-1.8)));
  return t*t*(3-2*t);
}
assert.ok(reach(5)<=Number(start));
assert.ok(reach(15)>Number(start)&&reach(15)<Number(end));
assert.ok(reach(20)>=Number(end));

// Roots stay planted. Both wind terms vanish at zero height, even in storms.
assert.match(windSway,/heightWind = max\(position.y,0\.\)/);
assert.match(windSway,/heightWind\*heightWind\*/);
assert.match(windSway,/min\(heightWind,1\.2\)/);
assert.match(windSway,/transformed\.xz \+=/);
assert.doesNotMatch(windSway,/texture|transformed\.y/);
for(const snippet of [stormAir,windSway]){
  assert.match(snippet,/normalize\(vec2\(1\.,\.28\)\)/);
  assert.doesNotMatch(snippet,/uniform |\b(for|while)\s*\(/);
}
console.log('Storm sight and distance guards, sampling budget and anchored wind passed');
