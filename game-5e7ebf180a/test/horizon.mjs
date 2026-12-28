// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/classic.js';
import { MAT } from '../shared/sim/materials.js';
import { boundarySites, verge } from '../client/render/prior-horizon.js';

let total=0;
const kinds=new Set();
for (const id of mapIds()) {
  const map=loadMap(id),{w,h,grid:{cells}}=map;
  const before=cells.slice(), sites=boundarySites(map);
  assert(sites.length>0 && sites.length<100,id);
  assert.deepEqual(boundarySites(map),sites);
  const at=(x,y)=>x<0||x>=w||y<0||y>=h?MAT.VOID:cells[y*w+x];
  for (const [i,{x,y,dx,dy,kind}] of sites.entries()) {
    kinds.add(kind);
    assert([MAT.ROCK,MAT.FENCE].includes(at(x,y)));
    assert.equal(at(x-dx,y-dy),MAT.OPEN);
    assert([1,2,3,4].some(n=>at(x+n*dx,y+n*dy)===MAT.VOID));
    assert(sites.slice(0,i).every(q=>Math.hypot(x-q.x,y-q.y)>=13));
    assert(map.extracts.every(e=>Math.hypot(x+.5-e.x,y+.5-e.y)>=5));
  }
  for(let j=0;j<w*h;j++) if(at(j%w,Math.floor(j/w))===MAT.OPEN)
    assert(!verge(map,j%w+.5,Math.floor(j/w)+.5));
  assert.deepEqual(before,cells);
  total+=sites.length;
}
assert.equal(kinds.size,8);
assert.deepEqual(boundarySites({id:'practice'}),[]);
console.log('Checked',total,'perimeter signs on',mapIds().length,'maps.');
