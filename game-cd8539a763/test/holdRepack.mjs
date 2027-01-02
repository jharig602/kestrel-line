import assert from 'node:assert/strict';
import { BTN,emptyCommand,sanitiseCommand } from '../shared/sim/commands.js';
import { SIM } from '../shared/tuning.js';
import { makeItem,capacityOf } from '../shared/items/registry.js';
import { nextRepack } from '../shared/items/repack.js';
import { makeInventory,addToGrid,stow,countCarried } from '../shared/items/inventory.js';
import { reloadInput } from '../client/reloadInput.js';
import { trainingOf } from "../shared/data/training.js";
import { raidAsk,createRaid,joinRaid,acceptCommands,tickRaid } from '../server/raid.js';

function fixture(){
  const inv=makeInventory(),gun=inv.equip.primary=makeItem('carbine-line',{mag:18});
  assert(stow({inv},makeItem('bag-day')));
  const spare=makeItem('mag-carbine-line',{mag:17});
  const second=makeItem('long-carbine-line',{mag:29});
  const wrong=makeItem('mag-smg-cutter',{mag:0});
  for(const item of [spare,second,wrong,makeItem('545-standard',{n:3}),makeItem('545-ap',{n:10}),makeItem('9mm-ball',{n:6})])
    assert(addToGrid(inv.bag,item),item.id);
  const raid=createRaid('checkpoint',811,{populate:false}),conn={id:1,send(){}};
  const p=joinRaid(raid,conn,'Rook',{inv});
  const input=reloadInput();
  let seq=0;
  const tick=buttons=>{
    const cmd={...emptyCommand(++seq),buttons:input(buttons,gun,inv,SIM.DT)};
    assert.equal(sanitiseCommand(cmd,seq-1).buttons,cmd.buttons);
    acceptCommands(raid,conn,[cmd]);tickRaid(raid);
    return cmd.buttons;
  };
  tick(0);
  return {gun,spare,second,wrong,inv,raid,p,tick,conn};
}
{
  const {gun,inv,tick}=fixture();
  assert.notEqual(nextRepack(inv,gun).uid,gun.uid,'never the one in the gun');
  assert.equal(tick(BTN.RELOAD),0);assert.equal(tick(0),BTN.RELOAD);
  assert(gun.reloading>0);
}
{
  const {gun,spare,second,wrong,inv,p,tick}=fixture();
  const seated=gun.magazine.uid;
  for(let n=0;n<120;n++){
    const b=tick(BTN.RELOAD);
    assert(!(b&BTN.RELOAD));
    if(n<10)assert(!p.action);
    assert.equal(gun.mag,18);
    if(second.mag<capacityOf(second))assert.equal(spare.mag,17);
  }
  tick(0);
  for(const it of [spare,second])assert.equal(it.mag,capacityOf(it),it.id);
  assert.equal(gun.magazine.uid,seated);
  assert.equal(wrong.mag,0);assert(!p.action);
  assert.equal(countCarried(inv,'545-standard'),0);
  assert.equal(countCarried(inv,'545-ap'),9);
  assert.equal(countCarried(inv,'9mm-ball'),6);
  assert.equal(nextRepack(inv,gun),null);
  assert.deepEqual(spare.layers,[['545-standard',19],['545-ap',1]]);
}
for(const interruption of ['release','silent','fire']){
  const {gun,spare,second,inv,p,tick,raid}=fixture();
  for(let n=0;n<21;n++)tick(BTN.RELOAD);
  assert(p.action?.repack);
  assert.equal(gun.mag,18);assert.equal(second.mag,30);
  if(interruption==='silent')for(let i=0;i<50;i++)tickRaid(raid);
  else tick(interruption==='fire'?BTN.FIRE:0);
  assert(!p.action,interruption);
  assert.equal(countCarried(inv,'545-standard'),2);
  assert.equal(spare.mag,17);
}
console.log('Tap, hold, never the seated one, matching spare magazines, mixed loads, fire, release and stale input passed.');

for(const level of [0,5,10]){
  const {p,raid,conn,spare,tick}=fixture();
  p.actor.training=trainingOf({reload:40*level*level});
  const each=.30-level*.01;
  const pack=op=>{
    assert.equal(raidAsk(raid,conn,{op,uid:spare.uid,ammo:'545-standard',one:true}),null);
    assert.equal(p.action.each,each);
    while(p.action)tick(0);
  };
  pack('load');
  assert.equal(p.gains.reload,1);
  pack('unload');pack('load');
  assert.equal(p.gains.reload,1);
  for(let i=0;i<12;i++)tick(BTN.RELOAD);
  assert.equal(p.action.each,each);
  assert.equal(p.gains.reload,1);
  while(p.gains.reload===1)tick(BTN.RELOAD);
  tick(0);
  assert.equal(p.gains.reload,2);
}
console.log('Trained packing rates, credited rounds and unload/reload protection passed.');
{ // The key again stops a reload: nothing has changed hands, it can begin again, and two quick taps are one reload.
  const {gun,inv,tick}=fixture(), had=JSON.stringify([gun.mag,gun.magazine]), ammo=countCarried(inv,'545-standard');
  const tap=()=>{tick(BTN.RELOAD);tick(0);}, rest=s=>{for(let n=0;n<Math.round(s*SIM.HZ);n++)tick(0);};
  tap();assert(gun.reloading>0);tap();assert(gun.reloading>0,'at once it is still the same reload');
  rest(.4);tap();assert.equal(gun.reloading,0);assert.equal(JSON.stringify([gun.mag,gun.magazine]),had);assert(!gun.swapPending);assert.equal(countCarried(inv,'545-standard'),ammo);
  rest(.2);assert.equal(gun.reloading,0);tap();assert(gun.reloading>0);
  // Held down from the start it goes on to the end.
  rest(.4);tick(BTN.RELOAD);assert.equal(gun.reloading,0);for(let n=0;n<90;n++)tick(BTN.RELOAD);assert.equal(gun.reloading,0,'and it does not begin again under the same press');
  tick(0);tap();rest(9);assert.equal(gun.reloading,0);assert.notEqual(JSON.stringify([gun.mag,gun.magazine]),had,'left alone it is finished');
}
{ // One shell at a time: what is in stays in.
  const inv=makeInventory();inv.equip.primary=makeItem('shotgun-drover',{mag:0});const gun=inv.equip.primary;
  assert(addToGrid(inv.pockets,makeItem(gun.ammoId,{n:8})));
  const raid=createRaid('checkpoint',812,{populate:false}),conn={id:1,send(){}};joinRaid(raid,conn,'Rook',{inv});
  const input=reloadInput();let seq=0;const tick=b=>{acceptCommands(raid,conn,[{...emptyCommand(++seq),buttons:input(b,gun,inv,SIM.DT)}]);tickRaid(raid);};
  tick(0);tick(BTN.RELOAD);tick(0);for(let n=0;n<600&&!gun.mag;n++)tick(0);assert.equal(gun.mag,1);for(let n=0;n<4;n++)tick(0);
  tick(BTN.RELOAD);for(let n=0;n<90;n++)tick(0);assert.equal(gun.reloading,0);assert.equal(gun.mag,1);assert.equal(countCarried(inv,gun.ammoId),7);
}
console.log('Stopping a reload passed');
