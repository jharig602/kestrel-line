import assert from 'node:assert/strict';
import { makeHealth, BLEED } from '../shared/sim/health.js';
import { conditions, injuryRows, injuryGroups } from '../client/ui/injuryStatus.js';

const parts=makeHealth().parts;
const before=structuredClone(parts);
assert.deepEqual(injuryRows(parts),[]);
assert.deepEqual(injuryRows(null),[]);
for(const bleed of [BLEED.NONE,BLEED.LIGHT,BLEED.HEAVY])for(const fractured of [true,false])
  for(const blacked of [true,false])for(const hp of [100,99,30]){
    const q={hp,max:100,bleed,fractured,blacked};
    const kinds=conditions(q);
    assert.equal(kinds.includes('heavy'),bleed===2);
    assert.equal(kinds.includes('light'),bleed===1);
    assert.equal(kinds.includes('fracture'),fractured);
    assert.equal(kinds.includes('lost'),blacked);
    assert.equal(kinds.includes('hurt'),!bleed&&!fractured&&!blacked&&hp<100);
  }
parts.head.hp-=1;
parts.leftHand.bleed=BLEED.LIGHT;
Object.assign(parts.rightThigh,{bleed:BLEED.HEAVY,fractured:true});
Object.assign(parts.leftFoot,{hp:0,blacked:true});
parts.rightCalf.fractured=true;
const snapshot=structuredClone(parts),rows=injuryRows(parts),groups=injuryGroups(rows);
assert.deepEqual(groups.map(g=>g.kind),['heavy','light','fracture','lost','hurt']);
assert.equal(rows[0].part,'rightThigh');
assert.deepEqual(groups[2].parts,['rightThigh','rightCalf']);
assert.deepEqual(groups[4].parts,['head']);
assert.deepEqual(snapshot,parts);
parts.rightThigh.bleed=0;
assert.equal(injuryRows(parts)[0].part,'leftHand');
parts.rightThigh.fractured=false;
parts.rightThigh.hp-=4;
assert.deepEqual(conditions(parts.rightThigh),['hurt']);
Object.assign(parts,before);
assert.deepEqual(injuryGroups(injuryRows(parts)),[]);
console.log('Injury combinations, coexistence, priority, counts and recovery passed.');
