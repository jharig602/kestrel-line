import assert from 'node:assert/strict';
import { createRaid, joinRaid, spawnBot, tickRaid, raidAsk } from '../server/raid.js';
import { S2C } from '../shared/net/protocol.js';
import { bodyLabel, roleTitle } from '../client/kinds.js';

const raid=createRaid('checkpoint',94), sent=[];
const conn={id:'witness',send:m=>sent.push(m)}, witness=joinRaid(raid,conn,'Witness');
const pos=()=>({x:witness.actor.x+.35,y:witness.actor.y,z:witness.actor.z});
for (const [kind,expected,hawk=false] of [['boss','Boss'],['guard','Guard'],['scav','Weasel'],['contractor','Hawk',true],['contractor','Viper'],['player','Weasel']]) {
  const name='Rook '+expected;
  const a=kind==='player'?joinRaid(raid,{id:'visitor',send(){}},name,{role:'scav'}).actor:
    spawnBot(raid,kind,pos(),raid.nextSquad++,{name,hawk}).actor;
  Object.assign(a,pos(),{alive:false,killer:{id:witness.actor.id,name:'Witness',kind:'player',part:'thorax',metres:1}});
  a.health.alive=false;
  for(let i=0;i<10;i++)tickRaid(raid);
  const kill=sent.findLast(m=>m.kill)?.kill;
  assert.equal(kill.name,name);
  assert.equal(roleTitle(kill),expected+(kind==='player'?' player':''));
  assert.equal(kill.kind,kind);
  const body=sent.filter(m=>m.t===S2C.GROUND).flatMap(m=>m.add).find(g=>g.corpse===a.id);
  assert.equal(bodyLabel(body),name+' · '+expected);
  assert.equal(raidAsk(raid,conn,{op:'search',id:body.id}),null);
  const opened=sent.findLast(m=>m.t===S2C.OPENED);
  assert.equal(bodyLabel(opened),bodyLabel(body));
  raidAsk(raid,conn,{op:'close'});
}
assert.equal(bodyLabel({}),'the body');
console.log('Passed raid roles, ground names and search headers.');
