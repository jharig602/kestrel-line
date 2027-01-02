// Exercise the actual GRIME program and the tags written before static batching.
import assert from 'node:assert/strict';
import { Builder, matte, surface, THREE } from '../client/render/surface.js';
import { furniture, materials, refit } from '../client/render/specimen.js';
import { container } from '../client/render/containers.js';
import { hardwareUV, hardwareFinish } from '../client/render/hardwareFinish.js';

const mat=surface(matte(),{grime:true});
const shader={...THREE.ShaderLib.standard,uniforms:{}};
mat.onBeforeCompile(shader);
assert.equal(mat.defines.GRIME,1);
const grime=shader.fragmentShader.split('#elif defined(GRIME)')[1].split('#elif defined(PICKUP)')[0];
const atlas=grime.slice(grime.indexOf('if(uField>.5)'),grime.indexOf('if(finish>=42.)'));
let cursor=-1;
for(const step of ['finish-10.', 'if(kTrim>.5)cell=17.', 'if(kCoat>.5)cell=22.',
                    hardwareUV,'vec4 pat=swatch(cell,coord);','vec3 original=',hardwareFinish]){
  const next=atlas.indexOf(step);
  assert(next>cursor,'missing or misplaced '+step.slice(0,36));
  cursor=next;
}
assert.equal(atlas.match(/\bswatch\(/g).length,1);
for(const code of [hardwareUV,hardwareFinish]){
  assert.doesNotMatch(code,/\b(?:texture\w*|swatch|discard|uTime|gl_\w+|uVis|uLamp|vColor|kGlaze)\b|diffuseColor\.a/);
  assert.match(code,/cell==22\. && finish<42\./);
}
assert.match(hardwareUV,/vec2\(faceCoord.x,1\.-faceCoord.y\)/);
const tags=b=>b.uv.filter((_,i)=>i%2===0).map(x=>Math.floor((x+.25)/4));
for(const [name,prop,model] of [
  ['steel','pipes','ammobox'],['pine','desk','crate'],
  ['paint','pump','cooler'],['vents','machine','locker']
]){
  const cell=materials.indexOf(name);
  assert.equal(furniture[prop][0],cell);
  for(const code of [hardwareUV,hardwareFinish])assert(code.includes('cell=='+cell+'.'));
  const box=new Builder();
  box.box(3,0,5,.9,1.3,.17,'#acadac');
  refit(box,0,furniture[prop]);
  assert.deepEqual([...new Set(tags(box))],[cell+10]);
  // On a vertical panel, the top of the vent image belongs at UV y=1.
  for(let i=0;i<box.p.length/3;i++)if(Math.abs(box.n[i*3+1])<.1)
    assert.equal(box.uv[i*2+1],Number(box.p[i*3+1]>.65));
  const b=new Builder();
  container(b,{x:.5,y:.5,kind:model},Math.PI/2);
  assert(tags(b).includes(cell+10),model);
}
console.log('Passed steel, pine, paint and vent material tags, upright panels and single hardware sample.');
