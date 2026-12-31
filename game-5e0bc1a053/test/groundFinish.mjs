// Verify the assembled material, the atlas assignments used at runtime,
// and protection of line art and carpet. No browser or remote assets.
import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {SURFACES} from '../shared/world/floors.js';
import {groundCells} from '../client/render/level.js';
import {LAYER} from '../client/render/materials.js';
import {matte,surface} from '../client/render/surface.js';
import {groundFinish,snowFinish} from '../client/render/groundFinish.js';

const shader={vertexShader:'',fragmentShader:'void main() {\n#include <map_fragment>\n}',uniforms:{}};
const ground=surface(matte(),{ground:{}});
ground.onBeforeCompile(shader);
const src=shader.fragmentShader;
assert.equal(ground.defines.COUNTRY,0);
for(const study of [groundFinish,snowFinish]){
  assert.equal(src.split(study).length,2);
  assert.match(study,/^\s*#ifdef GROUND/);
  assert.doesNotMatch(study.replace(/\/\/.*$/gm, ""),/\b(?:texture\w*|swatch|stuff|fragments|discard|uniform|uTime|gl_FragCoord|gl_FragDepth|uVis)\b/);
  assert.match(study,/1\.-marks\.a/);
  assert.match(study,/fineView/);
}
// Wear follows the atlas, fresh snow follows wear and the port edge
// still blends the completed surface into the off-map quay.
let cursor=-1;
for(const step of ['float scuff =',groundFinish,'float layer=outside',snowFinish,'kRough=mix(kRough,snowRough','pave=max(quay,yard)']){
  const next=src.indexOf(step);
  assert(next>cursor,'Missing or out of order: '+step.trim().slice(0,35));
  cursor=next;
}
for(const textile of [12,13,17])assert(groundFinish.includes('finishCode!='+textile+'.'));
for(const [name,code] of Object.entries({snow:0,road:1,wood:2,tile:3,metal:4,rock:5}))assert.equal(LAYER[name],code);

const seen=new Set(), finishes=new Set();
for(const id of mapIds()){
  const m=loadMap(id);
  for(const [z,f] of m.floors.entries()){
    const original=f.surface.slice(),{base,snow}=groundCells(m,z);
    for(let i=0;i<base.length;i++){
      const type=SURFACES[f.surface[i]];
      seen.add(type);finishes.add(base[i]);
      if(type==='snow'){
        assert(base[i]===LAYER.road||base[i]===LAYER.rock);
        assert(snow[i]>0);
      }else if(type==='wood'||type==='tile'){
        assert(base[i]===LAYER[type]||base[i]>=12);
        assert.equal(snow[i],0);
      }else if(type==='metal')assert.equal(base[i],LAYER.metal);
    }
    assert.deepEqual(f.surface,original);
  }
}
for(const type of ['snow','road','wood','tile','metal','rock'])assert(seen.has(type),type);
for(const textile of [12,13,17])assert(finishes.has(textile));
console.log('Ground finish • six surfaces across all districts, protected textiles and paint, no new shader taps');
