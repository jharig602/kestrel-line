import assert from 'node:assert/strict';
import { Builder } from '../client/render/surface.js';
import { container } from '../client/render/containers.js';
import { CONTAINERS } from '../shared/world/floors.js';

const shapes=new Set();
for (const {kind} of Object.values(CONTAINERS)) {
  for (let i=0;i<4;i++) {
    const b=new Builder();
    container(b,{x:.5,y:.5,kind},i*Math.PI/2);
    assert(b.p.length && b.p.every(Number.isFinite),kind);
    assert(b.i.every(j=>j>=0 && j<b.p.length/3),kind);
    assert(b.p.every((n,j)=>j%3===1?n>=-1e-6&&n<2:n>=0&&n<=1),kind+' fits its tile');
    if(!i) shapes.add(b.p.join(','));
  }
}
assert.equal(shapes.size,7);
console.log('Passed seven distinct container models, all four orientations.');
