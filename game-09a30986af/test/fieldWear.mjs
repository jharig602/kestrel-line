import assert from 'node:assert/strict';
import {materials} from '../client/render/specimen.js';
import {surface,matte,THREE} from '../client/render/surface.js';
import {fieldWear} from '../client/render/fieldWear.js';
for(const [n,name] of [[15,'cloth'],[5,'oxide'],[6,'concrete']]){
  assert.equal(materials[n],name);
  assert(fieldWear.includes('cell=='+n+'.'));
}
assert.doesNotMatch(fieldWear,/\b(?:texture\w*|swatch|discard|gl_FragDepth|uTime|uniform)\b/);
const mat=surface(matte(),{grime:true});
assert.equal(mat.defines.GRIME,1);
const s={...THREE.ShaderLib.standard,uniforms:{}};
mat.onBeforeCompile(s);
const f=s.fragmentShader;
assert.equal(f.split(fieldWear).length,2);
const a=f.indexOf('vec4 pat=swatch(cell,coord);');
const b=f.indexOf(fieldWear);
const c=f.indexOf('diffuseColor.rgb=mix(original,worn');
assert(a>0 && a<b && b<c);
assert(f.indexOf('float weavePx=')<f.indexOf('if(cell==15.)',b));
assert(fieldWear.includes('1.-smoothstep(.003,.009,weavePx)'));
assert.equal(materials[11],'spruce');
assert.match(f,/#ifdef PINE[^#]*float growth=[^#]*rim\*backlit/);
console.log('Cloth, oxide, concrete and needles use original swatches with close-view rib filtering and preserved coatings.');
