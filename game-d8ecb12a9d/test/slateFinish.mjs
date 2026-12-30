import assert from 'node:assert/strict';
import {Builder,matte,surface,THREE} from '../client/render/surface.js';
import {slate} from '../client/render/blackpineJoinery.js';
import {slateFinish} from '../client/render/slateFinish.js';

const material=surface(matte(),{roof:1});
const shader={...THREE.ShaderLib.standard,uniforms:{}};
material.onBeforeCompile(shader);
assert.equal(material.defines.ROOF,1);
const src=shader.fragmentShader;
assert.equal(src.split(slateFinish).length,2);
let cursor=-1;
for(const step of ['#elif defined(ROOF) && !defined(GRIME)','course=run/vec2(.72,.47)',
  't=fract(cell);','vec2 sl=mix','roofTile=swatch(ROOF==2?12.:27.',slateFinish,
  'kN=normalize(kFace-vec3(sl.x,0.,sl.y))','#elif defined(WALL)']){
  cursor=src.indexOf(step,cursor+1);
  assert(cursor>=0,step.slice(0,50));
}
assert.match(slateFinish,/^\s*#if ROOF == 1\s+if\(uRegionID!=1\.\)/);
assert.match(slateFinish,/float bare=\(1\.-lying\)\*focus/);
assert.match(slateFinish,/turn\?bevel\.yx:bevel/);
assert.doesNotMatch(slateFinish,/\b(?:texture\w*|swatch|stuff|discard|uniform|sight|uVis|uLid|gl_FragDepth)\b|diffuseColor\.a|lying\s*=/);

// Actual hip geometry must meet the 47 cm material grid on all four slopes.
// Only the ridge and eave may end a course away from that grid.
const b=new Builder(),x=17.23,z=61.58,run=3.73,span=6.12;
slate(b,{x,z,span,run,eave:2,pitch:.47,hip:true,tint:[1,1,1]});
const sides=new Set();
let joints=0;
for(let i=0;i<b.p.length/3;i++){
  if(b.n[i*3+1]===0)continue;
  const turned=b.uv[i*2+1]===1;
  const along=b.p[i*3+(turned?0:2)];
  const offset=along-(turned?x:z);
  sides.add((turned?'x':'z')+Math.sign(b.n[i*3+(turned?0:2)]));
  const distanceFromEave=(turned?span:run)-Math.abs(offset);
  if(distanceFromEave<1e-5||distanceFromEave>run-1e-5)continue;
  assert(Math.abs(along/.47-Math.round(along/.47))<1e-5);
  joints++;
}
assert.equal(sides.size,4);
assert(joints>0);
console.log('Slate finish • atlas 27, cover mask, four slopes and',joints,'aligned course vertices');
