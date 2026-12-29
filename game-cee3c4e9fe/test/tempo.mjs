import assert from 'node:assert/strict';
import {claim} from '../server/economy.js';
import {paceOf,rested} from '../shared/data/recovery.js';
import {waitFor,coatOf} from '../shared/data/sides.js';

assert.deepEqual(paceOf(),{mend:25,knit:15,feed:32});
assert.deepEqual(paceOf({infirmary:2,stove:2}),{mend:8,knit:5,feed:8});
const at=1000, body={at,food:10,water:20,parts:{}}, half=rested(body,at+16*60000);
assert.equal(half.food,60);
assert.equal(half.water,70);
assert.equal(waitFor(0),10);
assert.equal(waitFor(30),3);
assert.equal(coatOf({stations:{rack:3},scav:{xp:0,rep:0}}).wait,5);
for(const radio of [0,1,2]){
  const profile={insured:['one'],stations:{radio},returns:[]};
  claim(profile,[{uid:'one'}],at);
  assert.equal(profile.returns[0].at-at,(radio===2?9.5:19)*60000);
}
console.log('Base and upgraded recovery, coat and insurance timers passed.');
