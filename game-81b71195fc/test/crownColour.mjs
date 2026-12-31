import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {seasonObjects} from '../client/render/yearSurface.js';
import {Wild,updateShoots} from '../client/render/wild.js';
import {updateCrowns} from '../client/render/linden.js';
import {climate} from '../shared/world/year.js';

// Keep the brightness of a backlit target against these trees consistent.
// Test the actual linear palette in the material, including the conifer shift.
const Y=([r,g,b])=>.2126*r+.7152*g+.0722*b;
const rgb=s=>s.split(',').map(Number);
const [,cool,warm]=seasonObjects.match(/vec3 summer=mix\(vec3\(([^)]+)\),vec3\(([^)]+)\),warmth\);\s*leaf=mix\(leaf,summer/);
const [,shade,light]=seasonObjects.match(/leaf\+=mix\(vec3\(([^)]+)\),vec3\(([^)]+)\),growth\)\*summer/);
const base=Y([.048,.127,.019]);
for(const end of [cool,warm])assert(Math.abs(Y(rgb(end))-base)<.001);
for(const shift of [shade,light])assert(Math.abs(Y(rgb(shift)))<.0004);
assert(rgb(warm)[0]-rgb(cool)[0]>.05 && rgb(cool)[2]-rgb(warm)[2]>.03);

const doc=globalThis.document;
const ink=new Proxy({getImageData:()=>({data: new Uint8ClampedArray(512*256*4)})},{get:(o,k)=>o[k]||(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ink})};
try{
  const kinds=['linden','grove','birch','fir'],w=new Wild(true),group=new THREE.Group(),disposables=[];
  for(const kind of kinds)for(let i=0;i<12;i++)w.add(kind,i*3+1,5,0,{r:.01});
  w.build(group,{},disposables);
  assert.equal(group.children.length,kinds.length);
  const counts=[];
  for(const day of [0,86,180,284,350]){
    const c=climate('checkpoint',day,720);
    updateShoots(c);updateCrowns(c);
    const row=[];
    for(const mesh of group.children){
      assert.equal(mesh.count,12);
      const {material:m,geometry:g}=mesh;
      assert.equal(m.alphaTest,.32);
      assert(m.alphaToCoverage&&mesh.castShadow);
      const wood=g.userData.wood;
      if(m.defines.PINE){assert.equal(g.drawRange.count,Infinity);continue;}
      const leaf=g.drawRange.count-wood;
      assert(leaf>=0 && leaf%6===0 && leaf+wood<=g.index.count);
      row.push(leaf);
    }
    counts.push(row);
  }
  for(const [i,full] of counts[2].entries()){
    assert.equal(counts[0][i]+counts[4][i],0);
    assert(counts[1][i]>0&&counts[1][i]<full);
    assert(counts[3][i]>0&&counts[3][i]<=full);
  }
  for(const item of disposables)item.dispose();
}finally{
  updateShoots(null);updateCrowns(null);
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
}
console.log('Crown pigment, linear luminance, alpha coverage, instance counts and seasonal leaf ranges passed');
