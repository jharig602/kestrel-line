import assert from 'node:assert/strict';
import { createQuestAudio } from '../client/questAudio.js';

const calls = [], bus = {};
const cue = createQuestAudio({
  place(pan, gain, cutoff, echo) {
    assert.equal(pan,0);
    assert.equal(echo,0);
    assert.ok(gain>0 && gain<=.4 && cutoff<=9000);
    return bus;
  },
  play(key, dest, {at,g,rate}) {
    assert.equal(dest,bus);
    assert.ok(g>0 && g<=1 && rate>0);
    calls.push([key,at]);
  },
  hiss(t,d,opts,dest) {
    assert.equal(dest,bus);
    assert.ok(opts.a>0 && opts.a<d && opts.g>0);
    calls.push(['brush',t+d]);
  },
  tone(t,d,f,f2,g,dest) {
    assert.equal(dest,bus);
    assert.ok(f>0 && f2>0 && g>0);
    calls.push(['ring',t+d]);
  }
});
const ac = {state:'suspended',currentTime:0};
function run(kind, time) {
  ac.currentTime=time;
  cue(ac,kind);
  return calls.splice(0);
}
cue(null,'finish');
assert.deepEqual(run('objective',0),[]);
ac.state='running';
const objective=run('objective',0);
assert.ok(objective.some(([k])=>k==='tick'));
assert.ok(objective.every(([,end])=>end<.48));
assert.deepEqual(run('objective',.01),[]);
assert.deepEqual(run('give',.03),[]);
assert.deepEqual(run('objective',.479),[]);
const finish=run('finish',.479);
assert.ok(finish.some(([k])=>k==='deep'));
assert.ok(finish.every(([,end])=>end<.479+1.3));
assert.equal(run('objective',.48).length,objective.length);
const accepted=run('accept',.49);
assert.ok(accepted.filter(([k])=>k==='brush').length>=3);
assert.ok(accepted.every(([,end])=>end<.49+.6));
assert.deepEqual(run('give',1.3).map(([k])=>k),['brush']);
assert.equal(run('objective',1.31).length,objective.length);
cue({state:'running',currentTime:0},'objective');
assert.deepEqual(calls,objective);
console.log('Quest audio passed for accept, finish, partial delivery, batched credits, suspension and context reset');
