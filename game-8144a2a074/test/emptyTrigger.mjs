import { applySnapshot } from '../client/predict.js';
import assert from 'node:assert/strict';
import { SIM } from '../shared/tuning.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeItem } from '../shared/items/registry.js';
import { makeInventory, addToGrid } from '../shared/items/inventory.js';
import { makeActor } from '../shared/sim/actor.js';
import { BTN,emptyCommand } from '../shared/sim/commands.js';
import { stepWeapon,reloadWork,rackDelay,switchWork } from '../shared/sim/weapon.js';
import { packWeapon,unpackWeapon } from '../shared/net/protocol.js';
import { gunCues } from '../client/actionAudio.js';
import { createRaid,joinRaid,tickRaid,raidAsk,acceptCommands } from '../server/raid.js';
import { trainingOf, classOf, modelKey } from '../shared/data/training.js';

function trial(def,trained,motion,dry){
  const gun=makeItem(def.id,{mag:0}), a=makeActor({weapon:gun});
  const training=trainingOf(trained?{reload:1e6,[classOf(def.id)]:1e6,[modelKey(def.id)]:1e6}:{});
  a.training=training;
  const normal=reloadWork(a,gun),side=makeItem('pistol-mk3'),draw=switchWork(a,gun,side);
  assert(Math.abs(normal-(def.shellTime||def.reloadTime)*(trained?.85*.925:1))<1e-7);
  const penalty=trained?.85*.925:1;
  const cues=[];
  const play=gunCues({dry:()=>cues.push('click'),reload:()=>{}},()=>{});
  const step=buttons=>{
    stepWeapon(a,{...emptyCommand(),buttons},SIM.DT);
    play(gun,!!(buttons&BTN.FIRE),!!def.shellTime);
  };
  if(dry){
    step(BTN.FIRE);step(BTN.FIRE);step(0);step(BTN.FIRE);step(0);
    assert.deepEqual(cues,['click','click']);
    assert.equal(rackDelay(gun),penalty);
    const snapshot=unpackWeapon(JSON.parse(JSON.stringify(packWeapon(gun))));
    const pred={me:{weapon:{...gun}}, sounds:[]};
    applySnapshot(pred,{actors:[],weapon:snapshot},null,0);
    assert.equal(rackDelay(pred.me.weapon),penalty);
    applySnapshot(pred,{actors:[],weapon:{...snapshot,needsRack:undefined}},null,0);
    assert.equal(rackDelay(pred.me.weapon),0);
    assert.equal(switchWork(a,gun,side),draw);
    a.reserve=0;step(BTN.RELOAD);assert(!gun.reloading && gun.needsRack);
    a.reserve=null;
  }
  assert.equal(reloadWork(a,gun),normal+(dry?penalty:0));
  step(BTN.RELOAD);
  assert(gun.reloading>0,gun.id);
  let ticks=0;
  while(gun.reloading>0 && ticks<600){
    a.vx=motion?2:0;a.sprinting=motion===2;
    step(0);ticks++;
  }
  assert(gun.mag===def.magSize && !gun.needsRack,gun.id);
  assert.equal(rackDelay(gun),0);assert.equal(reloadWork(a,gun),normal);
  return ticks;
}
for(const def of Object.values(WEAPONS))for(const trained of [false,true])for(const motion of [0,1,2]){
  const extra=trial(def,trained,motion,true)-trial(def,trained,motion,false);
  assert(Math.abs(extra-SIM.HZ*(trained?.85*.925:1))<1,def.id);
}
const auto=makeActor({weapon:makeItem('smg-cutter',{mag:1})});
const run=buttons=>stepWeapon(auto,{...emptyCommand(),buttons},SIM.DT);
run(BTN.FIRE);
assert(auto.weapon.justFired&&!auto.weapon.mag);
for(let i=0;i<45;i++)run(BTN.FIRE);
assert(!auto.weapon.needsRack && !auto.weapon.dryFire);
run(0);run(BTN.FIRE);assert(auto.weapon.needsRack && auto.weapon.dryFire);
run(0);run(BTN.RELOAD);auto.weapon.reloading=0;
assert(auto.weapon.needsRack);run(BTN.RELOAD);assert.equal(auto.weapon.reloading,reloadWork(auto,auto.weapon));
console.log('All guns, trained/untrained, idle/walk/sprint, repeat presses, holds, cancellation, no spare and owner sync passed.');

// Exercise the actual raid request path, not just the timing helpers.
function raidTrial(op,dry){
  const inv=makeInventory(),gun=inv.equip.primary=makeItem(op==='load'?'shotgun-drover':'carbine-line',{mag:0});
  const spare=makeItem('mag-carbine-line',{mag:10});
  assert(addToGrid(inv.pockets,op==='load'?makeItem(gun.ammoId,{n:4}):spare));
  const raid=createRaid('checkpoint',731,{populate:false}),conn={id:1,send(){}};
  const q=joinRaid(raid,conn,'Rook',{inv});
  let seq=0;
  const tick=(buttons=0)=>{acceptCommands(raid,conn,[{...emptyCommand(++seq),buttons}]);tickRaid(raid);};
  tick(0);tick(dry?BTN.FIRE:0);tick(0);
  assert.equal(!!gun.needsRack,dry);
  if(op==='auto')tick(BTN.RELOAD);
  else assert.equal(raidAsk(raid,conn,{op,uid:gun.uid,part:spare.uid,ammo:gun.ammoId,one:true}),null);
  while(!gun.mag&&seq<240)tick();
  assert(gun.mag && !gun.needsRack,op);
  assert(!q.action && !gun.reloading,JSON.stringify([op,dry,q.action,gun.reloading]));
  return seq;
}
for(const op of ['auto','insert','load']){
  const normal=raidTrial(op,false),dry=raidTrial(op,true);
  assert.equal(dry-normal,SIM.HZ,op);
}
console.log('Server reload, manual magazine and loose first shell each add exactly one second.');
