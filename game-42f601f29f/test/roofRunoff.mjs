import assert from 'node:assert/strict';
import {buildings,roof} from '../client/render/roofs.js';
import {sections,elevation} from '../client/render/architecture.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {Builder,matte,surface,THREE} from '../client/render/surface.js';
import {ventStains,roofRunoff} from '../client/render/roofRunoff.js';

for(const kind of [1,2]){
  const mat=surface(matte(),{roof:kind}),program={...THREE.ShaderLib.standard,uniforms:{}};
  mat.onBeforeCompile(program);
  const src=program.fragmentShader, at=src.indexOf(roofRunoff);
  assert(at>src.indexOf('float lying = smoothstep(.54') && at<src.indexOf('#elif defined(WALL)'));
  assert.equal(src.split(roofRunoff).length,2);
}
assert(roofRunoff.includes('(1.-lying)') && roofRunoff.includes('uSettled.y'));
assert.doesNotMatch(roofRunoff,/texture|discard|uniform|gl_FragDepth|uVis|uLid|sight|diffuseColor\.a/);

// Check against absolute positions on both slopes. A roof raised to the
// third floor is not stained by the chimney of a lower outbuilding.
function sample(turn,span,high){
  const b=new Builder();
  b.quad([-span,2.3,0],[span,1.7,0],[span,1.7,-.5],[-span,2.3,-.5],
    [.287,.958,0],[[1,turn],[1,turn],[1.5,turn],[1.5,turn]],[.1,.2,.3]);
  ventStains(b,[[0,high,0]]);
  return [1,3].map(i=>Math.abs(b.uv[i]-turn));
}
for(const turn of [0,1]){
  const [up,down]=sample(turn,1,2.6);
  assert(down>up && up>0 && down<=1);
  assert.deepEqual(sample(turn,1,1.6),[0,0]);
  assert.deepEqual(sample(turn,4,3),[0,0]);
}

// Neither a long triangle nor a material whose UVs change orientation
// halfway across a face may smear a stain from a corner to the far edge.
for(const [span,flip] of [[7,0],[.8,1]]){
  const b=new Builder();
  b.quad([0,0,0],[span,0,0],[span,0,-1],[0,0,-1],[0,1,0],
    [[1,0],[1,flip],[2,0],[2,flip]],[.1,.2,.3]);
  const uv=b.uv.slice();
  ventStains(b,[[0,.7,0]]);
  assert.deepEqual(b.uv,uv);
}

let vertices=0,marked=0,roofs=0,covered=0;
const types=new Set();
for(const id of mapIds()){
  const map=loadMap(id);
  if(map.light==='dark')continue;
  const plan=buildings(map);
  for(const part of sections(map,plan)){
    const {skin,vents,steel}=elevation(map,part,roof(map,part,plan.which));
    if(!skin)continue;
    const uv=skin.uv.slice(),positions=skin.p.slice(),indices=skin.i.slice(),sites=structuredClone(vents);
    ventStains(skin,vents);
    assert.deepEqual(vents,sites);
    assert.deepEqual(skin.p,positions);
    assert.deepEqual(skin.i,indices);
    let hits=0;
    for(let j=0;j<uv.length;j+=2){
      vertices++;
      const v=skin.uv[j+1];
      assert.equal(skin.uv[j],uv[j],'eave distance changed');
      assert.equal(v>.5,uv[j+1]>.5,'course axis changed');
      if(v===uv[j+1])continue;
      const k=j/2*3;
      assert(Math.abs(v-uv[j+1])<=1);
      assert(vents.some(([x,h,z])=>h>=positions[k+1]&&h-positions[k+1]<=4&&Math.hypot(x-positions[k],z-positions[k+2])<2.71));
      hits++;
    }
    if(hits){types.add(!!steel);covered++;}
    if(vents.length)roofs++;
    marked+=hits;
  }
}
assert.equal(types.size,2);
assert(covered>0&&marked>0&&marked<.2*vertices);
console.log({vertices,marked,roofs,covered});
