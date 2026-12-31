import assert from 'node:assert/strict';
import {THREE,matte,surface} from '../client/render/surface.js';
import {groundCells} from '../client/render/level.js';
import {snowShoulders} from '../client/render/roadSnow.js';
import {bakeReturn,colourReturn} from '../client/render/colourReturn.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';

const texture=(w,h,snow)=>{
  const tex=new THREE.DataTexture(snow,w,h,THREE.RedFormat);
  tex.magFilter=tex.minFilter=THREE.LinearFilter;
  return tex;
};
const w=9,centre=40;
function sample(mat,hidden=false){
  const cells=new Uint8Array(w*w),deck=new Uint8Array(w*w).fill(DECK.SOLID);
  const coverCells=new Uint8Array(w*w);
  cells[centre]=mat;
  coverCells[centre]=+hidden;
  deck[centre+w]=DECK.NONE;
  cells[centre-w]=MAT.GLASS;
  const t=texture(w,w,new Uint8Array(w*w));
  bakeReturn({land:{coverCells},floors:[{w,h:w,deck,walls:{cells}}]},0,t);
  return i=>Array.from(t.image.data.slice(4*i+2,4*i+4));
}
for(const mat of [MAT.SHEET,MAT.CONCRETE,MAT.PLYWOOD,MAT.BRICK]){
  const rgb=sample(mat),warm=mat===MAT.BRICK||mat===MAT.PLYWOOD;
  const [red,blue]=rgb(centre+1);
  assert.equal(red>blue,warm);
  assert(red+blue>0 && red+blue<150);
  assert.deepEqual(rgb(centre-1),rgb(centre+1));
  for(const i of [centre+2,centre-2,centre-w,centre+w])assert.deepEqual(rgb(i),[0,0]);
  assert.deepEqual(sample(mat,true)(centre+1),[0,0]);
}
for(const m of [MAT.OPEN,MAT.GLASS,MAT.ROCK,MAT.LOW,MAT.FENCE])assert.deepEqual(sample(m)(centre+1),[0,0]);

let floors=0,receivers=0,bytes=0;
for(const id of mapIds()){
  const map=loadMap(id);let size=0;
  for(const [z,f] of map.floors.entries()){
    const {snow}=groundCells(map,z),t=texture(f.w,f.h,snow);
    const cells=f.walls.cells.slice(),deck=f.deck.slice();
    snowShoulders(map,z,t);
    const previous=t.image.data.slice(),stride=previous.length/snow.length;
    bakeReturn(map,z,t);
    const d=t.image.data;
    assert.equal(t.format,THREE.RGBAFormat);
    assert.equal(t.magFilter,THREE.LinearFilter);
    assert.deepEqual(f.walls.cells,cells);
    assert.deepEqual(f.deck,deck);
    for(let i=0;i<cells.length;i++){
      assert.equal(d[i*4],previous[i*stride]);
      assert.equal(d[i*4+1],stride===2?previous[i*stride+1]:0);
      assert(d[i*4+2]+d[i*4+3]<=255);
      if(cells[i]===MAT.OPEN && (d[i*4+2]||d[i*4+3])){
        assert.equal(deck[i],DECK.SOLID);
        assert([i-1,i+1,i-f.w,i+f.w].some(j=>[MAT.CONCRETE,MAT.BRICK,MAT.SHEET,MAT.PLYWOOD].includes(cells[j])));
        receivers++;
      }
    }
    size+=d.length-previous.length;
    floors++;
  }
  bytes=Math.max(bytes,size);
}
const shader={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(shader);
assert(shader.fragmentShader.includes(colourReturn));
assert(colourReturn.includes('min(seen.r,seen.g)') && colourReturn.includes('uSurvey<.5'));
assert(!colourReturn.includes('texture'));
assert(receivers>1000);
console.log({floors,receivers,peakExtraBytes:bytes});
