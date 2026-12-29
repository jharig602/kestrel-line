import assert from 'node:assert/strict';
import { SIM } from '../shared/tuning.js';
import { createRaid,joinRaid,tickRaid,extractBlocked } from '../server/raid.js';
import { newProfile,loadProfile,saveProfile,useStore } from '../server/profiles.js';
import { settleContracts } from '../server/contracts.js';
import { pinBalance } from '../shared/data/honors.js';
import { wearClothes } from '../server/tailor.js';

const files=new Map(),store={read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)};
useStore(store);
let hunter=newProfile('Watch');
function run(offset,leave=false) {
  const results=new Map();
  const raid=createRaid('checkpoint',701,{onEnd:(p,r)=>{
    results.set(p.name,r);
    settleContracts(p.profile,p,r);
  }});
  const join=(name,squad='crew')=>{
    const p=joinRaid(raid,{id:name,send(){}},name,{squad});
    p.raidRef=raid;
    p.profile=name==='A'?hunter:newProfile(name);
    return p;
  };
  const a=join('A'),b=join('B'),other=join('C','other');
  const exit=a.exits.find(e=>!extractBlocked(raid,a,e));
  const step=n=>{for(let i=0;i<n;i++)tickRaid(raid);};
  const inside=p=>{p.exits=[exit];Object.assign(p.actor,{x:exit.x,y:exit.y,z:exit.z});};
  const outside=p=>Object.assign(p.actor,{x:exit.x+10,y:exit.y,z:exit.z});
  inside(a);inside(other);outside(b);
  step(offset*SIM.HZ);inside(b);
  step(4*SIM.HZ+2);
  if(leave){
    assert(b.covered);
    outside(b);step(2);
    assert(!b.covered);inside(b);
  }
  step(8*SIM.HZ);
  assert.equal(results.size,3);
  assert(!results.get('C').stats.coveredExit);
  assert.equal(!!results.get('A').stats.coveredExit,offset<=3);
  assert.equal(!!results.get('B').stats.coveredExit,!leave&&offset<=3);
  saveProfile(hunter);useStore(store);hunter=loadProfile(hunter.id);
}
run(4);
assert(!hunter.stats.coveredExits);
run(1,true);
run(3); // exactly four seconds in common, first player processed first
for(let i=0;i<2;i++)run(2);
assert(!hunter.wardrobe.owned.includes('legs-watch'));
run(0);
assert.equal(hunter.stats.coveredExits,5);
assert.equal(wearClothes(hunter,'legs-watch'),null);
const player={role:'scav',squad:'friends',actor:{id:1},stats:{kills:[]}};
player.raidRef={players:new Map([[1,player],[2,{...player,actor:{id:2}}]])};
function result(how,repairs,lifts){
  settleContracts(hunter,player,{how,stats:{repairs,lifts}});
  saveProfile(hunter);useStore(store);hunter=loadProfile(hunter.id);
}
result('killed',1,2);
assert.equal(wearClothes(hunter,'feet-grid'),null);
assert(!hunter.stats.rescueRuns);
result('extracted',0,3);
result('extracted',0,1);
assert(!hunter.wardrobe.owned.includes('coat-recovery'));
result('extracted',0,1);
assert.equal(wearClothes(hunter,'coat-recovery'),null);
const earned=pinBalance(hunter.wardrobe);
result('extracted',1,1);
assert.equal(pinBalance(hunter.wardrobe),earned);
console.log('Squad exit timing, interruption, outsiders, scav rescues, persistence and one-time rewards passed.');
