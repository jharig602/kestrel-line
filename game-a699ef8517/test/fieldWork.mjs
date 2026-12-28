import assert from 'node:assert/strict';
import { createRaid,joinRaid,raidAsk,tickRaid,acceptCommands } from '../server/raid.js';
import { makeItem,itemDef } from '../shared/items/registry.js';
import { makeInventory,makeInvGrid,addToGrid,takeItem } from '../shared/items/inventory.js';
import { fieldRecipes,materials } from '../shared/items/fieldWork.js';
import { emptyCommand,BTN } from '../shared/sim/commands.js';
import { SIM,NEEDS } from '../shared/tuning.js';

const raid=createRaid('checkpoint',721,{events:true});
const inv=makeInventory(),conn={id:1,log:[],send(m){this.log.push(m);}};
inv.equip.primary=makeItem('carbine-line');
inv.pockets=makeInvGrid(1,1);
inv.bag=makeInvGrid(1,1);
inv.secure=makeInvGrid(2,2);
const put=(g,id,fir=false)=>{
  const it=makeItem(id,{fir});
  assert(addToGrid(g,it));
  return it;
};
const safe=put(inv.secure,'l-mittens');
const p=joinRaid(raid,conn,'Cook',{inv});
const ask=m=>raidAsk(raid,conn,m);
const cmd=r=>({op:'fieldWork',recipe:r.id,inputs:materials(inv,r).map(it=>it?.uid)});
const run=n=>{for(let i=0;i<n;i++)tickRaid(raid);};
const start=r=>assert.equal(ask(cmd(r)),null);
const [wrap,brace,clean,stew]=fieldRecipes;
assert(ask({...cmd(wrap),inputs:[safe.uid]}));
assert(ask({op:'fieldWork',recipe:'carbine-line',inputs:[]}));
for(const r of fieldRecipes){
  // The replacement rule requires single, non-stackable one-cell parts.
  for(const id of [...r.needs,...(r.result?[r.result]:[])]){
    const d=itemDef(id);
    assert.deepEqual([d.w,d.h,d.stack],[1,1,1]);
  }
}
const a=put(inv.pockets,'l-mittens',true),b=put(inv.bag,'l-mittens');
assert.deepEqual(cmd(wrap).inputs,[b.uid]);
const first=cmd(wrap);
start(wrap);
assert(ask(first));
assert(ask({op:'drop',uid:b.uid}));
assert.equal(ask({op:'cancel'}),null);
assert.equal(inv.bag.items[0].item,b);
for(const move of [{buttons:BTN.FIRE},{buttons:BTN.RELOAD},{mx:1}]){
  start(wrap);
  acceptCommands(raid,conn,[{...emptyCommand(p.highSeq+1),...move}]);
  run(1);
  assert(!p.action);assert.equal(inv.bag.items[0].item,b);
  acceptCommands(raid,conn,[emptyCommand(p.highSeq+1)]);
  run(1);
}
start(wrap);p.stats.taken++;run(1);assert(!p.action);
start(wrap);p.awayAt=raid.world.tick;run(1);p.awayAt=0;assert(!p.action);
start(wrap);
takeItem({inv},b.uid);
run(SIM.HZ*4+2);
assert.equal(inv.pockets.items[0].item,a);
assert(ask(first));
start(wrap);
run(SIM.HZ*4-1);
assert.equal(inv.pockets.items[0].item,a);
run(2);
const dressing=inv.pockets.items[0].item;
assert.equal(dressing.id,wrap.result);assert.equal(dressing.left,1);
assert(!dressing.fir);assert.equal(p.stats.looted,0);
assert(p.own.uids.has(dressing.uid));takeItem({inv},dressing.uid);
for(const r of [brace,clean,stew]){
  put(inv.pockets,r.needs[0],true);
  assert(ask(cmd(r)));
  put(inv.bag,r.needs[1]);
  const m=cmd(r);
  assert(ask({...m,inputs:m.inputs.slice().reverse()}));
  if(r===stew){
    p.warmth=100;p.actor.food=p.actor.water=100;assert(ask(m));
    p.warmth=15;p.actor.food=20;p.actor.water=50;
  }
  start(r);run(SIM.HZ*r.time+2);
  assert(!p.action);assert(ask(m));assert(!inv.bag.items.length);
  if(r.result){
    const it=inv.pockets.items[0].item;
    assert.equal(it.id,r.result);assert(!it.fir);
    if(r===brace)assert.equal(it.left,1);
    assert.equal(p.stats.looted,0);takeItem({inv},it.uid);
  }else{
    assert(!inv.pockets.items.length);
    const elapsed=r.time+2*SIM.DT;
    assert(p.warmth>=54);
    assert(Math.abs(p.actor.food-(75-NEEDS.FOOD*elapsed))<1e-6);
    assert(Math.abs(p.actor.water-(62-NEEDS.WATER*elapsed))<1e-6);
    assert.equal(p.stats.ate,1);assert.equal(p.stats.consumed['l-tin'],1);
  }
}
assert.equal(inv.secure.items[0].item,safe);
console.log('Field work passed · four recipes, interruption, full grids, stale choices, food, heat and loot accounting');
