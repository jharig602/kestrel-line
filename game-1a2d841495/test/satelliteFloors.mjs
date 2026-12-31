import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {slices,outline} from '../client/ui/cutaway.js';
import {pixelsPerMetre as P} from '../client/ui/recon.js';
globalThis.localStorage={getItem:()=>null};
const {indicator}=await import('../client/ui/raidAtlas.js');

for(const [x,y] of [[-100,30],[800,600],[150,-2],[0,350],[180,75]]){
  const p=indicator({x,y},360,150);
  assert.equal(p.outside,x!==180||y!==75);
  if(!p.outside)continue;
  assert(p.x>=15.99&&p.x<=344.01&&p.y>=15.99&&p.y<=134.01);
  assert(Math.abs((p.x-180)*(y-75)-(p.y-75)*(x-180))<1e-6);
  assert.equal(p.angle,Math.atan2(y-75,x-180));
}
globalThis.Path2D=class {
  runs=[];
  rect(...box){this.runs.push(box);}
  moveTo(){}
  lineTo(){}
};
let count=0;
for(const id of mapIds()){
  const map=loadMap(id),sheet=slices(map);
  const bytes=readFileSync(new URL('../client/recon/'+sheet.file,import.meta.url));
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
  assert.equal(bytes.readUIntLE(24,3)+1,sheet.w*P);
  assert.equal(bytes.readUIntLE(27,3)+1,sheet.h*P);
  let top=0;
  for(let z=1;z<map.floors.length;z++){
    const f=map.floors[z],box=sheet.levels[z];
    assert.equal(box.top,top);top+=box.h;
    const cells=new Uint8Array(f.deck.length);
    for(const [x,y,w,h] of outline(f).mask.runs){
      assert(x>=box.x&&x+w<=box.x+box.w&&y>=box.y&&y+h<=box.y+box.h);
      assert.equal(h,1);
      cells.fill(1,y*f.w+x,y*f.w+x+w);
    }
    assert.deepEqual(cells,f.deck.map(v=>Number(!!v)),id+' level '+z);
    count++;
  }
  assert.equal(top,sheet.h);
}
console.log(count,'cutaway projections, deck masks and offscreen quest directions passed.');
