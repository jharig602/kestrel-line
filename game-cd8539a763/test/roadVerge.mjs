import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {groundCells} from '../client/render/level.js';
import {roadVerge,snowFinish} from '../client/render/groundFinish.js';
import {snowShoulders} from '../client/render/roadSnow.js';
import {surface,matte} from '../client/render/surface.js';

const shader={vertexShader:'',fragmentShader:'void main() {\n#include <map_fragment>\n}',uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(shader);
const src=shader.fragmentShader;
assert.equal(src.split(roadVerge).length,2);
assert(src.indexOf(roadVerge)>src.indexOf('vec3 under=mix('));
assert(src.indexOf(roadVerge)<src.indexOf(snowFinish));
assert.match(roadVerge,/defined\(GROUND\) && COUNTRY == 0/);
assert.match(roadVerge,/outside>.0 && \(base==1\.\|\|base==5\.\) && pack<.12 && !rink/);
assert.match(roadVerge,/float pack=max\(uYear.z,uSettled.y\)/);
assert.doesNotMatch(roadVerge,/\b(?:kPool|kWater|cover|marks|uYear|uSettled)\s*[+*\-]?=|uTime|gl_FragCoord|uVis|discard/);

// Evaluate the same smoothstep limits against the actual bilinear ground
// masks. A constant wall apron must not turn into a dirt stripe.
const [,lo,a,b,hi]=roadVerge.match(/margin=smoothstep\(([.\d]+),([.\d]+),level\)\*\(1\.-smoothstep\(([.\d]+),([.\d]+),level\)\)/).map(Number);
const blend=Number(roadVerge.match(/mix\(cover,survey,([.\d]+)\)/)[1]);
const smooth=(l,r,x)=>{const t=Math.max(0,Math.min(1,(x-l)/(r-l)));return t*t*(3-2*t)};
const margin=x=>smooth(lo,a,x)*(1-smooth(b,hi,x));
for(const k of [0,40,99,105,255])assert.equal(margin(k/255),0);
assert.equal(margin(.61),1);
assert.match(roadVerge,/1\.-smoothstep\(\.035,\.38,marks.a\)/);
assert.match(roadVerge,/1\.-smoothstep\(\.0,\.12,max\(kPool,kWater\)\)/);

for(const id of mapIds()){
  if(id==='tunnels'||id==='tram')continue;
  const m=loadMap(id),f=m.floors[0],{base,snow}=groundCells(m,0);
  const texture={image:{data:snow}},before=snow.slice();
  snowShoulders(m,0,texture);
  const data=texture.image.data;
  const read=i=>(data===snow?snow[i]:(1-blend)*snow[i]+blend*data[2*i+1])/255;
  let transitions=0;
  for(let y=1;y<f.h-1;y++)for(let x=1;x<f.w-1;x++){
    const i=f.w*y+x;
    if(![1,5].includes(base[i]))continue;
    for(const j of [i+1,i+f.w]){
      if(![1,5].includes(base[j])||Math.abs(snow[i]-snow[j])<90)continue;
      const left=read(i),right=read(j);
      if([.25,.5,.75].some(t=>margin(left+(right-left)*t)>.45))transitions++;
    }
  }
  assert(transitions>100,id+' lacks visible shoulder samples');
  assert.deepEqual(snow,before);
  console.log(id,transitions,'exposed road or trail transitions');
}
