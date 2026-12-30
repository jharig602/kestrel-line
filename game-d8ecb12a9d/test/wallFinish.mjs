import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Builder, matte, surface, THREE } from '../client/render/surface.js';
import { LAYER } from '../client/render/materials.js';
import { container } from '../client/render/containers.js';
import { wallFinish, storageFinish, trunkFinish, windowFinish } from '../client/render/wallFinish.js';

function shader(options, flags={}) {
  const mat=surface(matte(),options);
  Object.assign(mat.defines,flags);
  const program={...THREE.ShaderLib.standard,uniforms:{}};
  mat.onBeforeCompile(program);
  return { ...program, defines:mat.defines };
}
function between(source,start,end,fragment) {
  const i=source.indexOf(start), j=source.indexOf(end,i+start.length);
  assert(i>=0 && j>i && source.slice(i,j).includes(fragment),start);
  assert.equal(source.split(fragment).length,2,'one insertion per fragment');
}

const level=readFileSync(new URL('../client/render/level.js',import.meta.url),'utf8');
for(const [mat,name] of Object.entries({CONCRETE:'concrete',BRICK:'brick',SHEET:'sheet',ROCK:'cliff',PLYWOOD:'plywood'})) {
  assert(level.includes('[MAT.'+mat+']: LAYER.'+name));
  const program=shader({layer:LAYER[name]});
  assert.equal(program.defines.WALL,1);
  assert.equal(program.uniforms.uLayer.value,LAYER[name]);
  assert(wallFinish.includes('uLayer=='+LAYER[name]+'.'));
  between(program.fragmentShader,'float lip = smoothstep(1.49','kN = normalize(kFace - side',wallFinish);
}
for(const [kind,finish] of Object.entries({crate:36,locker:33})){
  for(let i=0;i<4;i++){
    const b=new Builder();
    container(b,{x:.5,y:.5,kind},i*Math.PI/2);
    const tags=new Set(b.uv.filter((_,i)=>i%2===0).map(x=>Math.floor((x+.25)*.25)));
    assert(tags.has(finish) && tags.has(5) && tags.has(7),kind+' stock and fittings');
  }
  assert(storageFinish.includes('finish=='+finish+'.'));
}
between(shader({grime:true}).fragmentShader,'float finish=floor','kSlope*=1.-.88*clear',storageFinish);
between(shader({sway:true,veil:true},{PINE:1}).fragmentShader,'float leafShade=','#ifdef ROOF',trunkFinish);
assert(level.includes('glazing.defines.WINDOW_GLASS=1'));
between(shader({},{WINDOW_GLASS:1}).fragmentShader,'#ifdef WINDOW_GLASS','outgoingLight+=roomLight',windowFinish);

for(const code of [wallFinish,storageFinish,trunkFinish,windowFinish]) {
  assert.doesNotMatch(code,/\b(?:texture\w*|swatch|discard|gl_FragDepth|gl_Position|seen|uVis|uLamp)\b|diffuseColor\.a/);
}
console.log('Passed five wall layers, crate and locker face tags, bark, glazing and shader isolation.');
