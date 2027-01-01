// The shader must follow the actual side of the building, including
// narrow walls drawn inside a cell and both orientations of the pipe.
import assert from 'node:assert/strict';
import { loadMap,mapIds } from '../shared/world/maps/index.js';
import { MAT } from '../shared/sim/materials.js';
import { indoors } from '../shared/world/floors.js';
import { wallGeometry } from '../client/render/level.js';
import { LAYER } from '../client/render/materials.js';
import { wallFinish } from '../client/render/wallFinish.js';

assert.deepEqual([LAYER.concrete,LAYER.brick,LAYER.sheet],[6,7,8]);
assert(wallFinish.includes('fitting>.5 && uLayer>=6. && uLayer<=8.'));
const counts={pipes:0,grilles:0,sheltered:0,outside:0};
const sides=new Set(),stock=new Set();
for(const id of mapIds()){
  const map=loadMap(id);
  for(const [z,f] of map.floors.entries())for(const material of [MAT.CONCRETE,MAT.BRICK,MAT.SHEET]){
    const {uv,p,n}=wallGeometry(map,z,material)[0];
    for(let i=0,j=0;i<uv.length;i+=8,j+=12){
      const code=uv[i];
      for(let k=0;k<4;k++){
        assert.equal(uv[i+2*k],code);
        assert.equal(uv[i+2*k+1]*2,p[j+3*k+1]);
      }
      if(!code){counts.sheltered++;continue;}
      assert.equal(z,0);
      assert(map.light!=='dark'&&!f.basement);
      const nx=n[j], ny=n[j+2];
      const x=(p[j]+p[j+3])*.5+nx*.51;
      const y=(p[j+2]+p[j+5])*.5+ny*.51;
      if(x>=0&&x<f.w&&y>=0&&y<f.h)assert(!indoors(f,x,y,f.w),id+' indoor face '+x+','+y);
      counts.outside++;
      stock.add(material);
      if(Math.abs(code)===2){
        assert.equal(Math.sign(code),nx+ny);
        sides.add(code);
        counts.pipes++;
      }else if(code===3)counts.grilles++;
      else assert.equal(code,1);
    }
  }
}
assert(stock.has(MAT.BRICK)&&stock.has(MAT.SHEET));
// Some rotations of the map set have no exposed concrete. Exercise all
// three stocks against an indoor south side in the same small fixture.
for(const material of [MAT.CONCRETE,MAT.BRICK,MAT.SHEET]){
  const w=7,cells=new Uint8Array(w*w), surface=new Uint8Array(w*w);
  cells[24]=material;surface[31]=2;
  const fixture={id:'checkpoint',light:'day',floors:[{w,h:w,walls:{w,h:w,cells},surface}]};
  const [b]=wallGeometry(fixture,0,material);
  assert.equal(b.uv.length,32);
  for(let j=0;j<4;j++)assert.equal(!!b.uv[j*8],b.n[j*12+2]!==1);
}
assert.equal(sides.size,2);
assert(Object.values(counts).every(n=>n>0));
console.log('Masonry and sheet wall geometry',counts);
