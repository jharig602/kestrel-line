import assert from 'node:assert/strict';
import {createRaid,joinRaid,tickRaid} from '../server/raid.js';
import {tunnelArrival} from '../server/ai/brain.js';
import {SIM} from '../shared/tuning.js';
for(const seed of [1,29,77,151,255]){
  const raid=createRaid('tunnels',seed,{populate:true,startDay:172,startMinute:720});
  const p=joinRaid(raid,{id:1,send(){}},'Tester',{role:'pmc'});
  const first=raid.bots.filter(b=>tunnelArrival(raid,b,b.actor));
  assert.equal(first.length,0,'no enemies inside boarding/entry clearance at deployment, seed '+seed);
  assert(!tunnelArrival(raid,{actor:p.actor},p.actor),'player is never restricted');
  for(let k=0;k<60*SIM.HZ;k++){
    tickRaid(raid);
    assert(!raid.bots.some(b=>b.actor.alive&&tunnelArrival(raid,b,b.actor)), 'opening minute seed '+seed+' tick '+k);
  }
  assert(!tunnelArrival(raid,raid.bots[0],{...raid.map.land.railway.stop}), 'platform opens after one minute');
}
console.log('Tunnel: five seeded first minutes clear at train platform and insertions, players unrestricted.');
