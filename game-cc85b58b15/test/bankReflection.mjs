import assert from 'node:assert/strict';
import {bankField,bankReflection,slices} from '../client/render/bankReflection.js';
import {THREE,Builder,matte,surface} from '../client/render/surface.js';
import {MAT} from '../shared/sim/materials.js';
import {riverBridge} from '../client/render/crossingKit.js';
import {railPort} from '../client/render/railPort.js';
import {loadMap} from '../shared/world/maps/index.js';

const cells=new Uint8Array(32*32);
const map={w:32,h:32,id:'blackpine',land:{},floors:[{walls:{cells}}],
  zones:[{x0:2,y0:2,x1:7,y1:7,z:0},{x0:14,y0:2,x1:17,y1:8,z:1}]};
for(const key of ['people','loose','fittings','doors','containers','loot'])
  Object.defineProperty(map,key,{get(){throw Error('Unexpected source '+key)}});
cells[2+2*32]=cells[4+4*32]=cells[14+2*32]=MAT.BRICK;
cells[3+2*32]=MAT.GLASS;
cells[12+17*32]=MAT.TREE;
const alpha=(t,x,z,k)=>t.image.data[((k*t.image.height+Math.floor(z*2))*t.image.width+Math.floor(x*2))*4+3];
const t=bankField(map,new Builder());
assert.equal(t.image.depth,slices.length);
assert.equal(alpha(t,2.5,2.5,2),255);
assert.equal(alpha(t,12.5,17.5,4),255);
for(let k=0;k<slices.length;k++){
  assert.equal(alpha(t,4.5,4.5,k),0); // interior partition
  assert.equal(alpha(t,14.5,2.5,k),0); // upper storey
  assert.equal(alpha(t,3.5,2.5,k),0); // opening
}

for(const id of ['checkpoint','freight']){
  const m=loadMap(id),b=new Builder();
  if(id==='checkpoint')for(const span of m.land.spans)riverBridge(b,span);
  else railPort(b,m);
  const atlas=bankField(m,b);
  assert(atlas.image.data.length<=4358144);
  if(id==='checkpoint'){
    for(const [lo,hi,y,r] of m.land.spans){
      const z=y+r+.78;
      assert(alpha(atlas,(lo+hi)/2,z,2),'upper rail');
      assert(!alpha(atlas,(lo+hi)/2,z,6),'sky over rail');
    }
  }else{
    assert(alpha(atlas,129,31,0),'quay edge');
    assert(alpha(atlas,129.5,31,1),'mooring post');
  }
  atlas.dispose();
}
{
  const pit=bankField({w:32,h:32,id:'quarry',land:{},floors:map.floors,zones:map.zones},new Builder());
  for(let k=0;k<slices.length;k++)assert.equal(alpha(pit,12.5,17.5,k),0,'no lone tree on the pool');
  pit.dispose();
}
const banks={value:t};
for(const options of [{country:1},{country:2},{country:3},{ground:{}},{grime:true},{}]){
  const material=surface(matte(),{...options,banks}),shader={...THREE.ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  assert.equal(!!material.defines.BANK_REFLECTION,options.country===2);
  assert.equal(shader.uniforms.uBankShape,options.country===2?banks:undefined);
  assert(shader.fragmentShader.includes(bankReflection));
}
assert(bankReflection.includes('min(source.r,source.g)')&&bankReflection.includes('min(seen.r,seen.g)'));
assert(!bankReflection.match(/uLamp|uFlash|uReflection|uBase|uTorch|uBeam/));
t.dispose();
console.log('Bank reflections • real bridge rails and quay, trees, opaque shells, privacy and receiver gates passed');
