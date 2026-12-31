import assert from 'node:assert/strict';
import { shotDirection } from '../server/shotDirection.js';
import { onFire } from '../server/combat.js';
import { makeGrid } from '../shared/sim/grid.js';
import { makeActor } from '../shared/sim/actor.js';
import { makeItem } from '../shared/items/registry.js';
import { makeRng } from '../shared/core/rng.js';
import { makeSnapshot, readSnapshot } from '../shared/net/protocol.js';
import { NOISE, soundsFor } from '../shared/sim/sound.js';

const map={floors:[{walls:makeGrid(32,22)}]};
const shooter=makeActor({id:1,kind:'scav',x:12,y:10,weapon:makeItem('carbine-line')});
const world={tick:300,actors:new Map([[1,shooter]]),map,sounds:[],projectiles:[],rng:makeRng(67)};
const raid={world,map,players:new Map(),events:[],bots:[],drivers:new Map()};
shooter.aim=0;
onFire(raid,shooter,{buttons:0,pitch:0});
shooter.aim=Math.PI;
const [shot]=world.sounds;
assert(Number.isInteger(shot.tone)); delete shot.tone; // test/reportTone.mjs looks at the row with a tone in it
assert.equal(shot.aim,0);
assert.equal(shotDirection(shot,shot),undefined);
assert.equal(shotDirection({...shot,aim:undefined},shooter),undefined);
assert.equal(shotDirection({...shot,aim:Math.PI/2},{x:shot.x,y:shot.y+8}),1);
for(const [x,y,d] of [[20,10,1],[12,18,0],[4,10,-1]]){
  const ear=makeActor({id:2,x,y});
  const [heard]=soundsFor(map,ear,[shot]);
  assert.equal(heard.direction,undefined);
  assert.equal(heard.aim,undefined);
  const direction=shotDirection(shot,ear);
  assert.equal(direction,d);
  const msg=makeSnapshot(world,ear,new Map(),[
    heard,{...heard,direction},{...heard,kind:NOISE.CRACK,direction},{...heard,direction:2}
  ]);
  assert.deepEqual(msg.n.map(r=>r.length),[6,7,6,6]);
  assert.deepEqual(msg.n[1],[...msg.n[0],d]);
  msg.n[2].push(1);
  msg.n[3].push(.05);
  const [legacy,directed,other,invalid]=readSnapshot(msg).sounds;
  assert.deepEqual(directed,{...legacy,direction:d});
  assert.equal(directed.tag,shot.tag);
  for(const sound of [legacy,other,invalid]) assert(!('direction' in sound));
}
console.log('Direction at emission, unchanged hearing, six-field compatibility and optional gunshot-only field passed');
