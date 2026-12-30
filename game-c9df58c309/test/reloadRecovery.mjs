import assert from 'node:assert/strict';
import { ask, hello } from '../server/session.js';
import { useStore } from '../server/profiles.js';
import { acceptCommands, createRaid, extractBlocked, joinRaid, raidAsk, tickRaid } from '../server/raid.js';
import { S2C } from '../shared/net/protocol.js';
import { RAID } from '../shared/tuning.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { capacityOf, makeItem } from '../shared/items/registry.js';
import { addToGrid, countCarried, locate, makeInventory, takeItem } from '../shared/items/inventory.js';
import { service } from '../shared/items/magazines.js';

const files=new Map();
useStore({read:k=>files.get(k),write:(k,v)=>files.set(k,v)});
function client(id,guest=false) {
  const conn={id,guest,close(){},send(m){
    if(m.t===S2C.ANSWER) this.err=m.err;
    if(m.t===S2C.SQUAD) this.code=m.code;
  }};
  hello(conn,{name:id});
  return conn;
}
function request(c,op,args={}) {
  c.err='No response';
  ask(c,{op,i:1,...args});
  assert(!c.err,op+' / '+c.err);
}

// Launch a squad. The guest starts a reload just before leaving the raid.
const host=client('Host'),guest=client('Guest',true);
request(host,'squad',{do:'make'});
request(guest,'squad',{do:'join',code:host.code});
request(guest,'squad',{do:'ready',on:true});
request(host,'squad',{do:'go'});
for(const c of [host,guest]) request(c,'deploy',{squad:true,map:'checkpoint',role:'pmc'});
const raid=host.raid,p=raid.players.get(guest.id);
for(const c of [host,guest]) request(c,'loaded',{id:raid.id});
request(host,'planStart',{id:raid.id,on:true});
raid.assembly.start=Date.now()-1;
tickRaid(raid);
const gun=p.actor.weapon, uid=gun.uid, spare=p.nextMag.uid, mag=gun.magazine.uid;
gun.mag--;
const n=gun.mag, loose=countCarried(p.inv,gun.ammoId);
acceptCommands(raid,guest,[{...emptyCommand(1),buttons:BTN.RELOAD}]);
tickRaid(raid);
assert(gun.reloading>0);
assert(raidAsk(raid,guest,{op:'unload',uid}),'a real reload must keep the hands busy');
const exit=p.exits.find(e=>!extractBlocked(raid,p,e));
Object.assign(p.actor,{x:exit.x,y:exit.y,z:exit.z});
p.zone=exit;p.extract=RAID.EXTRACT_SECONDS;
tickRaid(raid);
assert.equal(guest.profile.last.how,'extracted');
request(guest,'leave');
// Do not reload the profile or reconnect before using the gunsmith.
request(guest,'unload',{uid,one:true});
const home=guest.profile.inv, kept=home.equip.primary;
assert.equal(kept.mag,n-1);
assert.equal(kept.magazine.uid,mag);
assert(locate({inv:home},spare));
assert.equal(countCarried(home,kept.ammoId),loose+1);
request(guest,'load',{uid,ammo:kept.ammoId,one:true});
assert.equal(kept.mag,n);
assert.equal(countCarried(home,kept.ammoId),loose);
// The home Gunsmith bulk buttons must finish in a single request.
request(guest,'unload',{uid});
assert.equal(kept.mag,0);
assert.equal(countCarried(home,kept.ammoId),loose+n);
request(guest,'load',{uid,ammo:kept.ammoId});
assert.equal(kept.magazine.uid,mag);
assert.equal(kept.mag,Math.min(capacityOf(kept),loose+n));
assert.equal(countCarried(home,kept.ammoId)+kept.mag,loose+n);
const filled=kept.mag;
request(guest,'eject',{uid});
assert.equal(locate({inv:home},mag).item.mag,filled);
console.log('Guest loaded, unloaded and ejected immediately after extracting mid-reload.');

// A gun from an old trade can still have an orphaned timer. A stash is
// only present at home. Keep the live-service guard for the same gun.
{
  const old=makeItem('carbine-line',{mag:4});
  old.layers=[['545-standard',3],['545-ap',1]];
  old.ammoId='545-ap'; old.reloading=2;
  const inv=makeInventory(),stash=makeInventory().pockets;
  inv.equip.primary=old;
  const unload={uid:old.uid,op:'unload',one:true};
  assert.equal(service({inv},unload),'Finish reloading first');
  assert.equal(service({inv,stash},unload),null);
  assert.equal(old.reloading,0);
  assert.equal(old.mag,3);
  assert.equal(old.ammoId,'545-standard');
  assert.equal(countCarried(inv,'545-ap'),1);
}

// A dead actor and its loot share item references. The dead owner may
// neither strand a reload nor tick a gun that another player picked up.
{
  const r=createRaid('checkpoint',57,{populate:false});
  const inv=makeInventory(),conn={id:'fallen',send(){}};
  const gun=inv.equip.primary=makeItem('shotgun-drover',{mag:2});
  assert(addToGrid(inv.pockets,makeItem(gun.ammoId,{n:4})));
  const q=joinRaid(r,conn,'Fallen',{inv});
  acceptCommands(r,conn,[{...emptyCommand(1),buttons:BTN.RELOAD}]);
  tickRaid(r);
  for(let i=0;gun.mag===2 && i<90;i++) tickRaid(r);
  assert.equal(gun.mag,3);
  assert(gun.reloading>0);
  q.actor.alive=false;q.actor.health.alive=false;
  tickRaid(r);
  const loot=r.ground.get('c'+q.actor.id).grid;
  const taken=takeItem({loot},gun.uid);
  assert.equal(taken.reloading,0);
  assert.equal(taken.mag,3);
  assert.equal(countCarried(inv,taken.ammoId),3);
  const next=makeInventory();
  next.equip.secondary=taken;
  assert.equal(service({inv:next},{op:'unload',uid:taken.uid}),null);
  assert.equal(countCarried(next,taken.ammoId),3);
  taken.reloading=1;
  tickRaid(r);
  assert.equal(taken.reloading,1);
}
console.log('Stale home timer, mixed feed, interrupted shell reload, corpse loot and ownership passed.');
