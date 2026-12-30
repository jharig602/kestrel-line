import assert from 'node:assert/strict';
import { archiveReport, readReport, reportDates } from '../client/ui/reportArchive.js';

// No indexedDB here. A private browser must still have session reports.
const row={map:'checkpoint',at:41,how:'killed',role:'pmc'};
const r={...row,at:77,ledger:{start:4800,kept:1100,cash:70,ammo:30,fee:0,lost:[]},stats:{loot:[{id:'l-water',n:1}]},story:{events:[{who:1}]},detail:{part:'head'}};
const changes=[{q:{name:'A route',extra:()=>{}},steps:[{g:{do:'leave'},text:'Reached'}]}];
await archiveReport('first',row.at,r,changes,()=>'Get out');
changes[0].steps[0].text='New';
r.stats.loot.length=0;
assert.deepEqual([...(await reportDates('first'))],[41]);
assert.equal((await reportDates('other')).size,0);
assert.equal(await readReport('other',row),null);
for(const field of [{at:77},{how:'unfinished'},{role:'scav'},{map:'unknown'}]){
  assert.equal(await readReport('first',{...row,...field}),null);
}
const entry=await readReport('first',row);
assert.equal(entry.changes[0].steps[0].label,'Get out');
assert.equal(entry.changes[0].steps[0].text,'Reached');
assert.equal(entry.result.stats.loot[0].id,'l-water');
assert.deepEqual(entry.result.story,r.story);
assert.deepEqual(entry.result.ledger,r.ledger);
assert.equal(entry.result.detail.part,'head');
await archiveReport('first',undefined,r,[]);
assert.equal((await reportDates('first')).size,1);
console.log('Archived reports retain quest changes, loot and death details per raid and profile.');
