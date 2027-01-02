import assert from 'node:assert/strict';
import {yardPieces} from '../client/render/shelterYard.js';
import {practiceYard,firingPoint} from '../shared/world/practiceYard.js';
import {targetPoint,walkable} from '../shared/camp.js';
import {yard} from '../shared/sim/practice.js';

for(const level of [0,1,2,3,4,5]){
  const map=yard(level), plan=practiceYard(level), pieces=yardPieces(level);
  assert.equal(map.w,level?65:40);
  assert.equal(map.h,29);
  assert.equal(pieces.length,plan.cover.length);
  assert.equal(pieces.filter(p=>p.kind==='b').length,level?2:0);
  for(const [i,{x,z,w,d,kind}] of pieces.entries()){
    if(kind==='n'||kind==='t')continue;
    const r=plan.cover[i];
    if(r.x>firingPoint.x)assert.deepEqual([x,z],targetPoint(r.x+w/2-firingPoint.x,r.y+d/2-firingPoint.y));
    for(let a=x-w/2;a<=x+w/2;a+=.25)for(let b=z-d/2;b<=z+d/2;b+=.25)
      assert(!walkable(a,b),'blocked camp route at '+[a,b]);
  }
}
console.log('Range cover alignment and walking clearance passed at levels 0–5.');
