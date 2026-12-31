import assert from 'node:assert/strict';
import {THREE,matte,surface} from '../client/render/surface.js';
import {puddleReflection,fillBasins} from '../client/render/puddles.js';
import {leaves} from '../client/render/linden.js';
import {Wild,updateShoots} from '../client/render/wild.js';

// Read the actual shader constants. A road in the centre of the view
// should show its aggregate even at full retention, and gain a strong
// reflection only as the view becomes nearly tangent to the surface.
const shader={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(shader);
const src=shader.fragmentShader;
assert(src.includes(puddleReflection)&&src.includes(fillBasins));
const [,r0,r1,exponent]=puddleReflection.match(/float fresnel=([.\d]+)\+([.\d]+)\*pow\(angle,([.\d]+)\)/);
const reflect=cos=>Number(r0)+Number(r1)*(1-cos)**Number(exponent);
assert.equal(reflect(1),.02);
assert(reflect(.62)<.03 && reflect(.5)<.052);
assert(reflect(.1)>.57 && reflect(0)===1);
assert(src.includes('fresnel*coverage'));
assert(src.includes('kPool*oldSky')&&src.includes('filmWet)*oldSky'));
const lift=Number(fillBasins.match(/\+([.\d]+)\*kWater/)[1]);
const [,start,end]=fillBasins.match(/edge=smoothstep\(([.\d]+),([.\d]+),level\)/);
assert(.5+lift<Number(start),'a flat midpoint should drain');
assert(.61+lift>Number(end),'low spots should still fill');

const before=globalThis.document;
const ink=new Proxy({},{get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ink})};
try{
  for(const bare of [true,false]){
    const w=new Wild(bare),group=new THREE.Group(),disposables=[];
    for(let i=0;i<3;i++)w.add('birch',5+i,3,0,{r:(i+.01)/997});
    w.build(group,{},disposables);
    for(const {geometry:geo,material} of group.children){
      assert.equal(material.map,leaves());
      assert(material.alphaTest>0 && material.defines.DECIDUOUS && material.defines.VEIL);
      const uv=geo.attributes.uv,ids=geo.index.array,wood=geo.userData.wood;
      for(const i of ids.slice(0,wood))assert(uv.getX(i)<.055 && uv.getY(i)===.5);
      assert.equal((ids.length-wood)/6,135);
      for(let j=wood;j<ids.length;j+=6){
        const card=ids.slice(j,j+6);
        const u=Array.from(card,i=>uv.getX(i)),v=Array.from(card,i=>uv.getY(i));
        assert(Math.min(...u)>.1 && Math.max(...u)-Math.min(...u)>.87);
        assert.equal(Math.max(...v)-Math.min(...v),1);
      }
      updateShoots({green:0,leaf:0,bloom:0});
      assert.equal(geo.drawRange.count,wood);
      updateShoots(null);
      assert.equal(geo.drawRange.count,ids.length);
    }
    for(const item of disposables)item.dispose();
  }
}finally{
  if(before===undefined)delete globalThis.document;
  else globalThis.document=before;
}
console.log('Wet road reflection, drainage, birch cutouts and bare branches passed.');
