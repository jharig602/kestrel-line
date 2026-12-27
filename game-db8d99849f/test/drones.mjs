import assert from 'node:assert/strict';
import { createRaid, joinRaid, raidAsk, tickRaid, acceptCommands } from '../server/raid.js';
import { tickDevices, deviceSnapshot } from '../server/drones.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { addToGrid, makeInventory, locate } from '../shared/items/inventory.js';
import { BTN } from '../shared/sim/commands.js';
import { floorsFromAscii } from '../shared/world/floors.js';
import { MAT } from '../shared/sim/materials.js';
import { readSnapshot, S2C } from '../shared/net/protocol.js';
import { TRADERS } from '../shared/data/traders.js';

for(const id of ['d-moth','d-badger','d-moth-strike','d-badger-strike']){
  const raid=createRaid('checkpoint',77), inv=makeInventory(), messages=[],other=[];
  const p=joinRaid(raid,{id:1,send:m=>messages.push(m)},'pilot',{inv});
  const q=joinRaid(raid,{id:2,send:m=>other.push(m)},'target',{inv:makeInventory()});
  Object.assign(p.actor,{x:3.5,y:5.5,z:0,aim:0});
  Object.assign(q.actor,{x:12.5,y:5.5,z:0,aim:Math.PI});
  const floors=floorsFromAscii([Array(14).fill('.'.repeat(80))]);
  raid.map=raid.world.map={...raid.map,floors};
  const it=makeItem(id);
  assert(TRADERS.find(t=>t.id==='vessel').stock.some(row=>row.includes(id)));
  const send=(action,more={})=>raidAsk(raid,p.conn,{op:'drone',do:action,id,...more});
  assert(addToGrid(inv.pockets,it));
  assert(send('launch',{uid:'unknown'}));
  assert(!send('launch',{uid:it.uid}));
  assert(!locate({inv},it.uid));
  assert(send('launch',{uid:it.uid}));
  const camera=()=>{const snap={};deviceSnapshot(raid,p,p,snap);return snap.cam;};
  assert.equal(camera().heat.length,2);
  const grid=floors[0].walls;
  for(let y=0;y<grid.h;y++)grid.cells[y*grid.w+6]=MAT.CONCRETE;
  assert.equal(camera().heat.length,1);
  assert(send('go',{x:12.5,y:5.5}));
  assert(send('go',{x:NaN,y:0}));
  for(let seq=1;seq<=36;seq++){
    acceptCommands(raid,p.conn,[{seq,mx:1,my:0,buttons:BTN.PILOT}]);
    tickRaid(raid);
  }
  assert(p.drone.x>4 && p.drone.x<6);
  assert.equal(p.actor.x,3.5);
  const last=log=>readSnapshot(log.filter(m=>m.t===S2C.SNAPSHOT).at(-1));
  assert.equal(last(messages).camera.id,id);
  assert(!last(other).camera);
  grid.cells.fill(0);
  grid.cells[5*grid.w+7]=MAT.LOW;
  assert.equal(!!send('go',{x:9,y:5.5}),itemDef(id).model==='badger');
  assert(!send('park'));
  grid.cells.fill(0);
  p.actor.clouds=[{x:9,y:5.5,z:0,radius:1}];
  assert.equal(camera().heat.length,1);
  p.actor.clouds=[];
  p.actor.x=70;
  assert(camera().offline && !camera().heat);
  assert(send('detonate'));
  p.actor.x=3.5;
  assert(!send('go',{x:12.5,y:5.5}));
  for(let i=0;i<90;i++)tickDevices(raid);
  assert(!p.drone.goal && Math.abs(p.drone.x-12.5)<.16);
  const parked=p.drone.x;
  for(let seq=37;seq<44;seq++){
    acceptCommands(raid,p.conn,[{seq,mx:1,my:0,buttons:0}]);
    tickRaid(raid);
  }
  assert(p.actor.x>3.5 && p.drone.x===parked);
  if(itemDef(id).strike){
    assert(!send('detonate'));assert(send('detonate'));
    for(let i=0;i<27;i++)tickRaid(raid);
    assert(!q.actor.alive);
    assert.equal(p.stats.kills[0].weapon,id);
  }else{
    assert(send('detonate'));
    p.drone.until=raid.world.tick;
    tickDevices(raid);
    assert(!p.drone);
  }
}
console.log('Four remotes: deployment, controls, walls, smoke, private telemetry, battery, waypoints, parked movement and HE passed.');
