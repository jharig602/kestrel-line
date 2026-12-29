import assert from 'node:assert/strict';
import {prepareSteps,finishEntry} from '../client/render/entry.js';

const events=[];
let running=true;
function* district(){
  try{
    yield 'floor';events.push('wall');yield 'roof';return 17;
  }finally{events.push('released');}
}
let time=0;
const run=pause=>prepareSteps(district(),()=>running,s=>events.push(s),pause,()=>time+=13);
assert.equal(await run(async()=>events.push('pause')),17);
assert.deepEqual(events,['floor','pause','wall','roof','pause','released']);
events.length=0;
assert.equal(await run(async()=>{running=false;}),null);
assert.deepEqual(events,['floor','released']);
running=true;
events.length=0;
await assert.rejects(run(async()=>{throw Error('interrupted');}),/interrupted/);
assert.deepEqual(events,['floor','released']);

// The first portrait can share the renderer only after the submitted
// terrain frame is finished. Poll without blocking, including on cancel.
function fence(){
  let lost=false,waits=0;
  const ctx={SYNC_GPU_COMMANDS_COMPLETE:1,TIMEOUT_EXPIRED:2,
    isContextLost:()=>lost, fenceSync:()=>3, flush(){events.push('flush');},
    clientWaitSync(id,flags,timeout){
      assert.deepEqual([id,flags,timeout],[3,0,0]);return ++waits===3?4:2;
    },
    deleteSync(id){assert.equal(id,3);events.push('delete');}};
  return {ctx,lose:()=>{lost=true;}};
}
events.length=0;
await finishEntry(fence().ctx,()=>true,async()=>events.push('pause'));
assert.deepEqual(events,['flush','pause','pause','delete']);
events.length=0;
await finishEntry(fence().ctx,()=>running,async()=>{running=false;});
assert.deepEqual(events,['flush','delete']);
events.length=0;
const attempt=fence();
await assert.rejects(finishEntry(attempt.ctx,()=>true,async()=>attempt.lose()),/context unavailable/);
assert.deepEqual(events,['flush','delete']);
console.log('Deployment yields, cancellation, failed builds and graphics fence release passed.');
