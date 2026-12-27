import assert from 'node:assert/strict';
import { createRaid, joinRaid, raidAsk, tickRaid } from '../server/raid.js';
import { toss, stepThrows, throwView, evade } from '../shared/sim/grenades.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid, countCarried, makeInventory } from '../shared/items/inventory.js';
import { trajectory, along, TYPES } from '../shared/sim/throws.js';
import { emptyCommand } from '../shared/sim/commands.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { floorsFromAscii } from '../shared/world/floors.js';
import { SIM } from '../shared/tuning.js';
import { readSnapshot, S2C } from '../shared/net/protocol.js';
import { NOISE } from '../shared/sim/sound.js';
import { practice } from '../client/practice.js';
import { newProfile } from '../server/profiles.js';
import { TRADERS } from '../shared/data/traders.js';

const args = kind => ({op:'throw',kind,angle:0,distance:10});
function setup(kind) {
  const raid=createRaid('checkpoint',77), inv=makeInventory(), messages=[];
  const from=joinRaid(raid,{id:1,send:m=>messages.push(m)},'thrower',{inv});
  const to=joinRaid(raid,{id:2,send(){}},'target',{inv:makeInventory()});
  Object.assign(from.actor,{x:3.5,y:5.5,z:0,aim:0});
  Object.assign(to.actor,{x:13.5,y:5.5,z:0,aim:Math.PI});
  const floors=floorsFromAscii([Array(14).fill('.'.repeat(30))]);
  raid.map=raid.world.map={...raid.map,floors};
  assert(addToGrid(inv.pockets,makeItem('g-'+kind)));
  return {raid,world:raid.world,from,to,messages};
}
const advance=(raid,n)=>{ for(let i=0;i<n;i++) tickRaid(raid); };
for (const kind of TYPES) {
  const {raid,from,to,world,messages}=setup(kind);
  assert(TRADERS[0].stock[0].includes('g-'+kind));
  assert(raidAsk(raid,from.conn,{...args(kind),distance:NaN}));
  assert(raidAsk(raid,from.conn,args('invalid')));
  assert.equal(countCarried(from.inv,'g-'+kind),1);
  assert.equal(raidAsk(raid,from.conn,args(kind)),null);
  assert.equal(countCarried(from.inv,'g-'+kind),0);
  assert(raidAsk(raid,from.conn,args(kind)));
  advance(raid,20);
  const snap=readSnapshot(messages.filter(m=>m.t===S2C.SNAPSHOT).at(-1));
  assert.equal(snap.grenades.items[0].kind,kind);
  assert(!('owner' in snap.grenades.items[0]));
  assert.equal(evade(world,to.actor,emptyCommand()),kind!=='smoke');
  advance(raid,43);
  assert(messages.filter(m=>m.t===S2C.SNAPSHOT).some(m=>readSnapshot(m).sounds.some(s=>s.kind===NOISE.BLAST)));
  if(kind==='frag') {
    assert.equal(to.actor.alive,false);
    assert.equal(from.stats.kills[0].weapon,'g-frag');
    assert.equal(from.fight.hits,0);
    assert.equal(from.stats.shots,0);
  } else {
    assert(to.actor.alive);
    assert.equal(visibilityOf(world.map,to.actor,from.actor),SEEN.NONE);
    assert.equal(!!to.actor.dazzled,kind==='flash');
    advance(raid,Math.round(13*SIM.HZ));
    to.actor.aim=Math.PI;
    assert.equal(visibilityOf(world.map,to.actor,from.actor),SEEN.SEEN);
    assert(!throwView(world,from.actor));
  }
}
{
  const {raid,world,from,to}=setup('frag');
  world.map.floors=floorsFromAscii([Array(14).fill('............#.................')]);
  const path=trajectory(world.map,from.actor,0,100);
  assert(path.blocked && path.x<12);
  assert(along(path,.5).up>along(path,0).up);
  toss(world,from.actor,args('frag'),from.inv);
  world.tick=60; stepThrows(raid);
  assert(to.actor.alive && !throwView(world,to.actor));
}
{
  const p=newProfile('range'), original=structuredClone(p);
  const sim=practice(p,p.inv.equip.primary);
  for (const kind of TYPES) {
    assert.equal(sim.toss(args(kind)),null);
    for(let i=0;i<65;i++) sim.tick(emptyCommand(i));
  }
  assert(sim.actor.alive && sim.score.plates===1);
  assert.deepEqual(p,original);
}
console.log('Passed inventory, throws, bot evasion, cover, damage, smoke, flash, audio events and safe practice.');
