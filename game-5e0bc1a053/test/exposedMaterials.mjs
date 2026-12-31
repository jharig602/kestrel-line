import assert from 'node:assert/strict';
import {exposedMaterials} from '../client/render/exposedMaterials.js';
import {districtPatina} from '../client/render/districtPatina.js';
import {THREE,matte,surface} from '../client/render/surface.js';
const program={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{grime:true}).onBeforeCompile(program);
assert.equal(program.fragmentShader.split(exposedMaterials).length,2);
assert.doesNotMatch(exposedMaterials,/\b(?:sampler2D|texture2D|swatch|uniform|discard)\b/);
assert.deepEqual([...new Set([...exposedMaterials.matchAll(/cell==(\d+)\./g)].map(m=>+m[1]))].sort((a,b)=>a-b),[4,12,14,16,18,20,28,29,30]);
function road(kind,z,r){
  const calls=[];let depth=0,rng=0;
  const ctx=new Proxy({}, {get:(obj,name)=>(...args)=>{
    if(name==='save')depth++;
    if(name==='restore')depth--;
    assert(depth>=0 && args.every(x=>typeof x!=='number'||Number.isFinite(x)));
    calls.push([name,...args]);
  }});
  districtPatina(ctx,{id:'freight',w:32,h:12,zones:[],land:{lines:[{points:[[1,4],[29,5]],kind,r}]}},z,4,()=>{rng++;return .4});
  assert.equal(depth,0);
  return {sweeps:calls.filter(([name])=>name==='quadraticCurveTo').length,rng};
}
const main=road('road',0,4),alley=road('road',0,1);
assert.equal(main.sweeps,alley.sweeps+2);
assert.equal(main.rng,alley.rng);
assert.equal(road('road',1,3).sweeps,0);
assert.equal(road('trail',0,3).sweeps,0);
console.log('Nine material responses, wheel paths, floors, road widths and unchanged scenery RNG passed');
