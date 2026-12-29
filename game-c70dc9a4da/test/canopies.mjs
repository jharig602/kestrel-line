import assert from 'node:assert/strict';
import {crossingCanopies, port} from '../client/render/crossingKit.js';
import {Builder} from '../client/render/surface.js';
import {stops} from '../shared/world/maps/cordon.js';

const roofs=crossingCanopies();
assert.equal(roofs.length,4);
const raised=(x,z)=>roofs.flatMap(({covers},i)=>covers(x,z)?[i]:[]);
for(const [i,bank] of stops.entries()){
  // Cross all three lanes including both seams, in both orientations.
  for(let step=0;step<=320;step++){
    const t=step/320;
    const x=bank[0][0]+.5+(i===2?0:1.5+6*t);
    assert.deepEqual(raised(x,60.5+16*t),[i]);
  }
  const {b}=roofs[i];
  assert.ok(b.p.length && b.p.every(Number.isFinite));
  for(let j=1;j<b.p.length;j+=3)assert.ok(b.p[j]>3.4,'booth geometry must stay down');
}
assert.deepEqual(raised(139,56),[0],'rotated corner');
assert.deepEqual(raised(151,56),[],'outside the tilted panel');
assert.deepEqual(raised(182,74),[1],'middle bank');
assert.deepEqual(raised(209.5,80.7),[]);
assert.deepEqual(raised(162,68),[]);
assert.deepEqual(raised(33.5,99),[3]);
assert.deepEqual(raised(41.6,99),[]);
assert.deepEqual(raised(33.5,104.6),[]);
assert.deepEqual(raised(-1,-1),[]);
const street=new Builder();
port(street);
assert.ok(street.p.some((x,i)=>i%3===0&&Math.abs(x-143.5)<2&&street.p[i+1]<2));
assert.ok(!street.p.some((x,i)=>i%3===0&&x>139&&x<155&&street.p[i+1]>4.4),'no duplicate lid');
console.log('The Crossing • independent banks, seams, rotated edges, fuel station and booths passed');
