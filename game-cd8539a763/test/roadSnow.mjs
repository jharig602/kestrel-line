import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {getRail} from '../shared/world/maps/cordon.js';
import {groundCells} from '../client/render/level.js';
import {roadSurface} from '../client/render/roadLayout.js';
import {snowShoulders} from '../client/render/roadSnow.js';
import {THREE,surface,matte} from '../client/render/surface.js';
import {structures} from '../client/render/works.js';

function atlas(map,z,snow){
  const {w,h}=map.floors[z];
  const texture=new THREE.DataTexture(snow,w,h,THREE.RedFormat);
  texture.minFilter=texture.magFilter=THREE.LinearFilter;
  snowShoulders(map,z,texture);
  assert.equal(texture.minFilter,THREE.LinearFilter);
  return texture;
}
for(const id of mapIds()){
  const map=loadMap(id),f=map.floors[0],{w}=f;
  const grid=f.surface.slice(),walls=f.walls.cells.slice(),survey=structuredClone(map.land.lines);
  const {snow}=groundCells(map,0),original=snow.slice(),mask=roadSurface(map,0);
  const texture=atlas(map,0,snow),data=texture.image.data;
  if(id==='tunnels'||id==='tram'||id==='blackpine'){
    assert.equal(data,snow);
    assert.equal(texture.format,THREE.RedFormat);
  }else{
    assert.equal(texture.format,THREE.RGFormat);
    assert.equal(data.length,2*snow.length);
    assert.deepEqual(data,atlas(map,0,snow).image.data);
    let changes=0;
    for(let i=0;i<snow.length;i++){
      assert.equal(data[2*i],original[i],'summer and wet mask');
      if(data[2*i+1]===original[i])continue;
      const x=i%w,y=Math.floor(i/w);
      assert(mask[i]<=1 && original[i]>0 && data[2*i+1]>=40);
      if(id==='resort')assert(!(x>=45 && x<76 && y>=90 && y<107));
      if(id==='checkpoint')assert(!(x>=117 && Math.abs(y-getRail(x))<=3.1));
      changes++;
    }
    assert(changes>100,id);
    if(id==='mill'){
      // Diagonal lane rising into the main bridge. Cells along the
      // shoulder should not snap from asphalt to a solid snow field.
      const row=Array.from({length:19},(_,i)=>2*(70*w+43+i));
      const before=row.map(i=>data[i]),after=row.map(i=>data[i+1]);
      const jump=a=>Math.max(...a.slice(1).map((x,i)=>Math.abs(x-a[i])));
      assert(new Set(after).size>=10);
      assert(jump(after)<jump(before)*.5);
      console.log('Millrace max step',jump(before),'to',jump(after));
    }
    console.log(id,changes,'winter shoulder cells');
  }
  if(map.floors[1]){
    const upper=groundCells(map,1).snow;
    assert.equal(atlas(map,1,upper).image.data,upper);
  }
  if(id==='mill'||id==='quarry'){
    const b=structures(map),colours=new Set();
    let count=0;
    for(let j=0;j<b.uv.length;j+=2){
      if(Math.floor((b.uv[j]+.25)/4)!==60)continue;
      const k=j*1.5, [x,y,z]=b.p.slice(k,k+3);
      assert(y>=.011-1e-6 && y<=.019+1e-6);
      assert(map.land.spans.some(([a,c,v,r])=>x>a&&x<c&&Math.abs(z-v-.5)<r+.5));
      if(b.n[k+1]>.99)colours.add(b.c[k]);
      count++;
    }
    assert.equal(count,24*map.land.spans.reduce((n,[a,c])=>n+c-a,0));
    assert(colours.size>=4);
  }
  assert.deepEqual(snow,original);assert.deepEqual(f.surface,grid);
  assert.deepEqual(f.walls.cells,walls);assert.deepEqual(map.land.lines,survey);
}
const shader={vertexShader:'',fragmentShader:'void main() {\n#include <map_fragment>\n#include <color_fragment>\n}',uniforms:{}};
surface(matte(),{grime:true,roof:6}).onBeforeCompile(shader);
assert.match(shader.fragmentShader,/if\(finish==60\.\)[\s\S]*?float tracks=[\s\S]*?#include <color_fragment>/);
console.log('Bridge slabs retain their footprint, vertex tint and seasonal coating');
const ground={vertexShader:'',fragmentShader:'void main() {\n#include <map_fragment>\n}',uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(ground);
assert.match(ground.fragmentShader,/uStorey==0\.[^\n]*max\(uYear.z,uSettled.y\)>0\.[\s\S]*?texture2D\(uSnow,vW.xz\/uSize\).g[\s\S]*?cover=mix\(cover,shoulder[\s\S]*?float lying =/);
