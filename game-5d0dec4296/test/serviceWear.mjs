// Exercise the tagged materials on the same shader paths as a district batch.
import assert from 'node:assert/strict';
import {matte,surface,THREE,Builder} from '../client/render/surface.js';
import {finishCode} from '../client/render/interiors.js';
import {LAYER} from '../client/render/materials.js';
import {refit,furniture,materials} from '../client/render/specimen.js';
import {hardwareFinish} from '../client/render/hardwareFinish.js';
import {groundFinish} from '../client/render/groundFinish.js';

function source(options){
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  surface(matte(),options).onBeforeCompile(shader);
  return shader.fragmentShader;
}
function ordered(source,steps){
  let offset=0;
  for(const step of steps){
    const next=source.indexOf(step,offset);
    assert(next>=0,'Missing or out-of-order step '+step.slice(0,42));
    offset=next+step.length;
  }
}

for(const [id,code] of [['mill',16],['relay',18],['resort',3]])
  assert.equal(finishCode({id},0,5,5,LAYER.tile),code);
assert.equal(finishCode({id:'checkpoint'},0,28,15,LAYER.tile),17);
assert.equal(LAYER.road,1);
const floor=source({ground:{}});
ordered(floor,['float finishCode=base','if(base>=12.)base=3.',groundFinish,
               'float layer=outside','kRough=mix(kRough,snowRough']);
ordered(groundFinish,['base==3.&&finishCode!=12.&&finishCode!=13.&&finishCode!=17.',
  'bool slab=finishCode>=16.', 'vec2(2.2,1.7)', 'if(slab){','floor(course)',
  'smoothstep(.015,.18,marks.a)', 'float joint=', 'float spall=','base==4.',
  'base==1.&&!(uRegionID==5.', 'uStorey==0. && cover<.414 && marks.a<.18',
  'max(uYear.z,uSettled.y)', 'max(kWater,kPool)', 'float seal=', 'min(kRough,']);

for(const [prop,stock] of [['blocks','concrete'],['concrete','concrete'],['pump','paint'],['trolley','paint']]){
  const box=new Builder();
  box.box(1,0,2,1.5,.9,.3,'#6a9585');
  refit(box,0,furniture[prop]);
  const cell=materials.indexOf(stock);
  assert(hardwareFinish.includes('cell=='+cell+'.'));
  assert.deepEqual([...new Set(box.uv.filter((_,i)=>!(i%2)).map(x=>Math.floor((x+.25)/4)))],[cell+10]);
}
const prop=source({grime:true});
ordered(prop,['if(kCoat>.5)cell=22.', 'vec4 pat=swatch(cell,coord);',
              hardwareFinish,'if(finish>=42.)']);
ordered(hardwareFinish,['cell==22. && finish<42.', 'min(border.x,border.y)',
  'float damage=', 'float primer=', 'float bare=', 'float oxide=', 'vec3 substrate=',
  'kRough=mix(kRough,.26+.58*oxide', 'cell==6.', 'vec2 corner=', 'float spall=']);
for(const code of [groundFinish,hardwareFinish]){
  assert.doesNotMatch(code.replace(/\/\/.*$/gm,''),/\b(?:texture\w*|swatch|uTime|uniform|discard|uVis|gl_\w+)\b|diffuseColor\.a/);
}
console.log('Checked control joints, protected asphalt, enamel and cast block tags in the assembled shaders');
