import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {passOrder} from '../tools/artPasses.mjs';
const csv=execFileSync(process.execPath,[fileURLToPath(new URL('../tools/raidInventory.mjs',import.meta.url)),'--passes'],{encoding:'utf8',maxBuffer:8e6});
const [head,...rows]=csv.trim().split(/\r?\n/).map(line=>line.slice(1,-1).split('","').map(s=>s.replaceAll('""','"')));
assert.deepEqual(head.slice(0,4),['Pass','Position','Order','Work ID']);
const original=rows.filter(r=>r[0]!=='Additional');
assert.equal(original.length,1660);
// The newer room models share one type on the grid. Track each design once,
// regardless of how many venues use it. Preserve the original named desks.
const interiors=rows.filter(r=>r[3].endsWith('/roommodels'));
assert(interiors.length>=65);
assert(interiors.every(r=>r[0]==='Additional'&&r[3]!=='fixture/interior/roommodels'));
for(const model of ['bed','loom','lockers','hull','timetable']){
  assert.equal(interiors.filter(r=>r[3]==='fixture/'+model+'/roommodels').length,1);
}
for(const desk of ['guest-writing-desk','hotel-reception-desk']){
  assert(original.some(r=>r[3]==='fixture/'+desk+'/fittings'));
}
assert.equal(new Set(rows.map(r=>r[3])).size,rows.length);
for(let i=0;i<=16;i++){
  const batch=rows.filter(r=>Number(r[0])===i);
  assert.equal(batch.length,i===0?125:i===16?95:96);
  for(let k=0;k<batch.length;k++){
    const r=batch[k];
    assert.equal(+r[1],k+1);
    if(!i)assert.equal(r[18],'Rebuilt and inspected');
    if(i&&r[4]==='Street elevation'){
      assert.equal(batch[k+1][4],'Roof');
      assert.equal(batch[k+1][15],r[15]);
    }
  }
}
const queue=[head.slice(2),...rows.map(row=>row.slice(2)).reverse()];
const extra=[-1,'future/entry'];
const plan=passOrder([...queue,extra]);
assert.equal(plan.at(-1)[0],'Additional');
assert.deepEqual(plan.slice(1,1661).map(r=>r[3]),original.map(r=>r[3]));
assert.throws(()=>passOrder([...queue,queue[1]]),/Duplicate/);
assert.throws(()=>passOrder(queue.filter(r=>r[1]!==original.at(-1)[3])),/Missing/);
console.log('1,660 original assets, 125 earlier reviews and 16 stable passes. Roof pairs, duplicate IDs, missing IDs and additions checked.');
