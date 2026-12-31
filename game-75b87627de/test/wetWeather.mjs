import assert from 'node:assert/strict';
import {groundWeather,rainImpacts} from '../client/render/wetWeather.js';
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

// The road and open water now share the late impact pass.
assert(src.indexOf(rainImpacts)>edge);
const impacts=rainImpacts.replace(/\/\/.*$/gm,'');
assert.doesNotMatch(impacts,/\b(?:for|while|texture\w*|swatch|discard|uVis|gl_FragCoord|uniform|sin|cos)\b/);
// The moving crest plus its widest pixel filter must fit the cell even
// at full gust and maximum random displacement. Otherwise it pops at seams.
function constant(re){
  const match=impacts.match(re);
  assert(match,re.source);
  return Number(match[1]);
}
const jitter=constant(/centre=\.5\+([.\d]+)\*/)*.5;
const drift=constant(/centre\.x\+=([.\d]+)\*/);
const maxRadius=constant(/radius-age\*([.\d]+)/);
const width=constant(/width=([.\d]+)\+/)+constant(/width=.*min\(([.\d]+),/);
assert(jitter+drift+maxRadius+width<.5);
assert.match(impacts,/smoothstep\(\.0,\.09,age\)\*\(1\.-smoothstep\(\.38,1\.,age\)\)/);
console.log('Road weather • shelter, paint, thaw, snow, calm water and impact footprint checks passed');

// Regression: the open sheet is COUNTRY=2 and has base=5. Placing
// impacts inside the base=1 road block silently drops all river rain.
const river={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{country:2}).onBeforeCompile(river);
const sheet=river.fragmentShader;
assert.equal(sheet.split(rainImpacts).length,2);
assert(sheet.indexOf(rainImpacts)>sheet.indexOf('float water=smoothstep('));
assert(sheet.indexOf(rainImpacts)<sheet.indexOf('diffuseColor.rgb *= a.rgb;'));
assert.match(impacts,/\|\| COUNTRY == 2/);
assert.match(impacts,/pool=water\*/);
assert.match(impacts,/pool=max\(rainBasin,kWater\*\(1\.-marks.a\)\)\*float\(uStorey==0\.\)/);
assert.match(impacts,/uSky.z>\.002 && uSurvey<\.5 && uRegionID!=8\./);
assert.match(impacts,/max\(uYear.z,uSettled.y\)/);
assert.match(impacts,/max\(uSky.w,uFront.y\)/);
assert.doesNotMatch(impacts,/\b(?:kWater|kPool|water|marks|kRough)\s*[*+-]?=/);
assert(impacts.indexOf('if(pool*falling')<impacts.indexOf('gritSeed('));
assert.match(impacts,/drop=gritSeed\(key\+fract\(floor\(cycle\)/);
assert.match(impacts,/front-\.63\*wake/);

// A heavier shower admits progressively more events without moving an
// existing ring. At survey scale the footprint fades to zero.
const [,from,to,bias,gain]=impacts.match(/strength=smoothstep\(([.\d]+),([.\d]+),([.\d]+)\+([.\d]+)\*uSky.z-drop.x\)/).map(Number);
const [,near,far]=impacts.match(/smoothstep\(([.\d]+),([.\d]+),pixel\)/).map(Number);
const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const fraction=(rain,pixel)=>{
  let active=0;
  for(let i=0;i<1000;i++)active+=ease(from,to,bias+gain*rain-i*.001);
  return active*.001*(1-ease(near,far,pixel));
};
const drizzle=fraction(.23,.035),steady=fraction(.64,.035),storm=fraction(1,.035);
assert(drizzle>.05 && drizzle<.3 && steady>drizzle && steady<storm && storm<.95);
assert(fraction(1,.07)>0 && fraction(1,.07)<storm);
assert.equal(fraction(1,.14),0);
console.log('Water and puddles • density, distance, weather gates and late material blend passed');
