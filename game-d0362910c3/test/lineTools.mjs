import assert from 'node:assert/strict';
import {supply} from '../shared/items/lineSupply.js';
import {makeItem} from '../shared/items/registry.js';
import {makeInventory,addToGrid,stow,countCarried} from '../shared/items/inventory.js';
import {MED_FOR} from '../shared/sim/medicine.js';
import {NOISE} from '../shared/sim/sound.js';
import {floorsFromAscii} from '../shared/world/floors.js';
import {createRaid,joinRaid,raidAsk,tickRaid} from '../server/raid.js';
import {stepThrows,throwView} from '../shared/sim/grenades.js';
import {setControl} from '../shared/world/controls.js';
import {toolReadout} from '../server/tools.js';
import {controlError} from '../server/controls.js';
import {reviverIn} from '../server/mates.js';
import {SIM} from '../shared/tuning.js';
for(const d of supply.filter(d=>d.type==='med')){
  if(d.pool)assert(MED_FOR.wounded.includes(d.id));
  for(const kind of d.fixes||[])assert(MED_FOR[kind].includes(d.id),d.id);
  if(d.revive){
    const inv=makeInventory();stow({inv},makeItem('rig-sorter'));stow({inv},makeItem(d.id));
    assert.equal(reviverIn(inv).id,d.id);
  }
}
function setup(room=true){
  const raid=createRaid('checkpoint',77), world=raid.world;
  const players=[1,2].map(id=>joinRaid(raid,{id,send(){}},'Crew'+id,{inv:makeInventory()}));
  const [a,b]=players;
  if(room){
    const floors=floorsFromAscii([Array(14).fill('.'.repeat(30))]);
    raid.map=world.map={...raid.map,floors};
    Object.assign(a.actor,{x:3.5,y:5.5,z:0,aim:0});
    Object.assign(b.actor,{x:13.5,y:5.5,z:0,aim:Math.PI});
  }
  return {raid,world,a,b};
}
for(const d of supply.filter(d=>d.throwable)){
  const {raid,world,a,b}=setup(),g=d.throwable;
  addToGrid(a.inv.pockets,makeItem(d.id));
  assert.equal(raidAsk(raid,a.conn,{op:'throw',kind:g.kind,angle:0,distance:10}),null);
  assert.equal(countCarried(a.inv,d.id),0);
  b.actor.vx=1;
  for(let i=0;i<(g.fuse+.25)*SIM.HZ;i++){world.tick++;stepThrows(raid);}
  assert.equal(throwView(world,b.actor).items[0].kind,g.kind);
  if(g.effect==='frag')assert(!b.actor.alive||!b.actor.health.alive);
  if(g.effect==='smoke')assert(a.actor.clouds.length);
  if(g.effect==='flash')assert(b.actor.dazzled>0);
  if(g.effect==='alarm')assert(world.sounds.some(s=>s.kind===NOISE.POWER));
  if(g.effect==='decoy')assert(world.sounds.some(s=>s.kind===NOISE.GUNSHOT));
  if(g.effect==='fire')assert(b.actor.health.parts.thorax.hp<b.actor.health.parts.thorax.max);
  if(['alarm','flare','decoy','smoke'].includes(g.effect))assert.equal(b.actor.health.parts.thorax.hp,b.actor.health.parts.thorax.max);
  world.tick+=60*SIM.HZ;stepThrows(raid);
  assert.equal(world.thrown.length,0);
}
const use=(raid,p,it)=>raidAsk(raid,p.conn,{op:'deployTool',uid:it.uid});
for(const d of supply.filter(d=>d.type==='utility'||d.type==='drone')){
  const {raid,world,a,b}=setup(false),it=makeItem(d.id);
  assert(addToGrid(a.inv.pockets,it));
  if(d.type==='drone'){
    assert.equal(raidAsk(raid,a.conn,{op:'drone',do:'launch',uid:it.uid}),null);
    assert.equal(a.drone.id,it.id);continue;
  }
  assert(use(raid,b,it));
  const door=raid.map.fixtures.doors[0];
  if(['wedge','breach'].includes(d.action)){
    Object.assign(a.actor,{x:door.x+(door.horizontal?0:1.2),y:door.y+(door.horizontal?1.2:0),z:door.z});
    assert(use(raid,a,it));
    setControl(raid.map,door,true);
    if(d.action==='breach')raid.wedges=new Map([[door.id,world.tick+SIM.HZ*35]]);
  }
  assert.equal(use(raid,a,it),null,d.id);
  assert.equal(countCarried(a.inv,d.id),0);
  assert(use(raid,a,it));
  if(d.action==='wedge'){
    const open={id:door.id,active:false};
    assert.match(controlError(raid,a.actor,open),/Wedged/);
    world.tick+=SIM.HZ*36;
    assert.equal(controlError(raid,a.actor,open),null);
  }
  if(d.action==='breach')assert(!raid.map.changed.has(door.id));
  if(d.action==='camera'){
    assert.equal(a.drone.id,it.id);
    assert(raidAsk(raid,a.conn,{op:'drone',do:'go',id:d.id,x:a.actor.x+1,y:a.actor.y}));
  }
  if(['glass','range'].includes(d.action)){
    assert(toolReadout(raid,a)[d.action]>=0);
    for(let i=0;i<4;i++)tickRaid(raid);
    world.tick+=91*SIM.HZ;assert(!toolReadout(raid,a));
  }
  if(['marker','sensor','screen'].includes(d.action))assert.equal(world.thrown.length,1);
}
console.log('All new field tools, throwables, drone deployments and medical selections passed.');
