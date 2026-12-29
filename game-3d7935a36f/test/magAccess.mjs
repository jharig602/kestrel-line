import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, raidAsk, acceptCommands } from '../server/raid.js';
import { makeItem } from '../shared/items/registry.js';
import { makeInventory, addToGrid, stow, locate } from '../shared/items/inventory.js';
import { packSelf, unpackSelf } from '../shared/net/protocol.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';

function trial(source, manual, interrupt=false) {
  const inv=makeInventory(),ctx={inv};
  const gun=inv.equip.primary=makeItem('carbine-line',{mag:0});
  for(const id of ['rig-canvas','bag-day']) assert(stow(ctx,makeItem(id)));
  const put=(where,n)=>{
    const mag=makeItem('mag-carbine-line',{mag:n});
    assert(where==='rig'?stow(ctx,mag):addToGrid(inv[where],mag));
    return mag;
  };
  const chosen=put(source,11);
  if(source==='rig') { put('rig',3);put('pockets',18);put('bag',20); }
  if(source==='bag') put('rig',0);
  const raid=createRaid('checkpoint',731,{populate:false});
  const conn={id:1,send(){}},q=joinRaid(raid,conn,'Rook',{inv});
  assert.equal(unpackSelf(packSelf(q.actor)).magSource,source);
  assert.equal(q.actor.reserve,11);
  let seq=0;
  const tick=(buttons=0)=>{acceptCommands(raid,conn,[{...emptyCommand(++seq),buttons}]);tickRaid(raid);};
  tick(manual?0:BTN.RELOAD);
  if(manual)assert.equal(raidAsk(raid,conn,{op:'insert',uid:gun.uid,part:chosen.uid}),null);
  if(interrupt){
    assert.equal(raidAsk(raid,conn,{op:'move',uid:chosen.uid,to:{c:'bag'}}),null);
    assert(!q.action&&!gun.reloading);
    assert.equal(gun.mag,0);
    return;
  }
  const old=gun.magazine.uid;
  while(gun.magazine.uid===old && seq<250)tick();
  assert.equal(gun.magazine.uid,chosen.uid);
  assert.equal(locate(ctx,old).root,source);
  return seq-1;
}
for(const manual of [false,true]){
  const ticks=['rig','pockets','bag'].map(s=>trial(s,manual));
  console.log(manual?'Manual':'Automatic',ticks);
  assert(Math.abs(ticks[0]-ticks[1]*.8)<2 && Math.abs(ticks[2]-ticks[1]*1.3)<2);
  trial('rig',manual,true);
}
