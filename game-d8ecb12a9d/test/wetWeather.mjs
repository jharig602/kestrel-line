import assert from 'node:assert/strict';
import {groundWeather} from '../client/render/wetWeather.js';
import {matte,surface,THREE} from '../client/render/surface.js';

const shader={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(shader);
const src=shader.fragmentShader;
const film=src.indexOf('float rainFilm='), edge=src.indexOf('// A bright meniscus',film);
assert(film>0 && edge>film);
assert.match(src.slice(film,edge),/rainFilm=uStorm\.x\*\(1\.-texture2D\(uLamp,vW\.xz\/uSize\)\.a\)/);
assert(src.includes('vec2 gritSeed(vec2 p)'));
// The shader can be tested independently before registration in surface.js.
if(src.includes(groundWeather)){
  assert.equal(src.split(groundWeather).length,2);
  assert(src.slice(film,edge).includes(groundWeather));
  assert(/uniform vec4 [^;]*\buFront\b/.test(src));
}
const code=groundWeather.replace(/\/\/.*$/gm,'');
assert.match(code,/^\s*#ifdef GROUND\s+if\(uStorey==0\./);
assert.match(code,/rainFilm\*wet\*\(1\.-marks\.a\)\*thawed\*\(1\.-snowCover\)/);
assert.match(code,/!rink && film/);
assert.match(code,/max\(max\(uSky\.w,uYear\.z\),uFront\.y\)/);
assert.match(code,/min\(uFront\.w,uStorm\.z\)/);
assert.doesNotMatch(code,/\b(?:for|while|texture\w*|swatch|discard|uVis|gl_FragCoord|uniform|sin|cos)\b/);
assert(code.indexOf('uTime')>code.indexOf('if(falling>.002)'));
assert(code.includes('float falling=closeRain*uSky.z;'));

// The moving crest plus its widest pixel filter must fit the cell even
// at full gust and maximum random displacement. Otherwise it pops at seams.
function constant(re){
  const match=code.match(re);
  assert(match,re.source);
  return Number(match[1]);
}
const jitter=constant(/centre=\.5\+([.\d]+)\*/)*.5;
const drift=constant(/centre\.x\+=([.\d]+)\*/);
const maxRadius=constant(/radius-age\*([.\d]+)/);
const width=constant(/width=([.\d]+)\+/)+constant(/width=.*min\(([.\d]+),/);
assert(jitter+drift+maxRadius+width<.5);
assert.match(code,/smoothstep\(\.0,\.09,age\)\*\(1\.-smoothstep\(\.38,1\.,age\)\)/);
console.log('Road weather • shelter, paint, thaw, snow, calm water and impact footprint checks passed');
