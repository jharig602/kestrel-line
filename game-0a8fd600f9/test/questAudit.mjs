import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const long=process.argv.includes('--long');
globalThis.location={search:long?'?scale=long':''};
const {audit,progression,checkExit}=await import('../tools/questAudit.mjs');
const {loadMap}=await import('../shared/world/maps/index.js');
const {navFor}=await import('../shared/world/nav.js');
const {resolveEvidence,evidenceSites}=await import('../shared/world/evidenceSites.js');
const {EVIDENCE}=await import('../shared/data/evidence.js');
const {evidenceTask}=await import('../client/ui/proof.js');

const {signature,issues,...counts}=await audit();
console.error(long?'Expanded':'Default',counts);
assert.deepEqual(issues,[]);
if(long) console.log(JSON.stringify(signature));
else {
  const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--long'],{encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
  console.log(child.stderr.trim());
  assert.deepEqual(JSON.parse(child.stdout),JSON.parse(JSON.stringify(signature)),'Job IDs and goal slots must survive changing scale');
}
// Inject broken content without changing the maps cached by the game.
const m=loadMap('checkpoint'), clue=EVIDENCE.find(e=>e.map===m.id);
const expected=evidenceSites(m).sites.get(clue.id);
const {inZone}=await import('../shared/world/floors.js');
const other=m.containers.find(c=>c.id!==expected.box.id && c.kind!=='safe' && inZone(expected.zone,c));
assert.ok(other,'A second real position for the cinema pickup');
const changed={...m,containers:[{...other,kind:clue.kind,id:'relocated'}]};
const resolve=survey=>resolveEvidence(survey,[clue]);
const relocated=resolve(changed).sites.get(clue.id);
assert.equal(relocated.box.id,'relocated');
assert.notDeepEqual(relocated.at,expected.at);
assert.deepEqual(evidenceTask(changed,{},clue.side,{do:'give',item:clue.id}).at,relocated.at);
const fallback=resolve({...changed,containers:[{...expected.box,kind:'crate'}]});
assert.ok(fallback.issues.length && fallback.sites.has(clue.id));
for(const bad of [{...changed,zones:[]},{...changed,containers:[]},
  {...changed,containers:[{...expected.box,kind:'safe'}]},
  {...changed,containers:[{...expected.box,z:99}]}]) {
  assert.ok(resolve(bad).issues.length);
  assert.equal(resolve(bad).sites.size,0);
}
assert.equal(evidenceTask(m,{},clue.side,{do:'give',item:clue.id},new Set([clue.id])),undefined);
assert.ok(!checkExit(m,navFor(m),null,{...m.extracts[0],x:-2}));
assert.ok(!checkExit(m,navFor(m),null,{...m.extracts[0],require:{after:1e7}}));
const fake=(id,after,map)=>({id,from:'vessel',after,goals:[{do:'visit',map}]});
assert.equal(progression('contractor',[fake('a',['b'],'one'),fake('b',['a'],'one')],['one'],{}).length,2);
assert.equal(progression('contractor',[fake('a',[],'two')],['one','two'],{two:{contractor:'a'}}).length,1);
