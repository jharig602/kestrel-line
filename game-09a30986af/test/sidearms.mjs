import assert from 'node:assert/strict';
import { makeItem, itemDef, itemsWhere, fitsPart } from '../shared/items/registry.js';
import { AMMO } from '../shared/items/ammo.js';
import { HUSHED, WEAPONS, gunTag } from '../shared/items/weapons.js';
import { makeInventory, stow, moveItem, allowedIn, fitsSlot, layOut, nextWeapon, addToGrid } from '../shared/items/inventory.js';
import { dumpRules, keepForKit } from '../shared/items/dump.js';
import { makeActor } from '../shared/sim/actor.js';
import { switchWork, reloadWork } from '../shared/sim/weapon.js';
import { SIM } from '../shared/tuning.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { makeRng } from '../shared/core/rng.js';
import { TRADERS } from '../shared/data/traders.js';
import { newProfile, mend, useStore } from '../server/profiles.js';
import { makeKit } from '../server/loot.js';
import { joinRaid, createRaid, raidAsk, tickRaid, acceptCommands } from '../server/raid.js';
import { practice } from '../client/practice.js';

const sides=itemsWhere(d=>d.sidearm);
assert.equal(sides.length,17);
const stock=TRADERS.find(t=>t.id==='vessel').stock.flat();
for(const d of itemsWhere(d=>d.type==='weapon')) {
  const it=makeItem(d.id);
  assert.equal(fitsSlot('sidearm',it),d.sidearm);
  assert.equal(allowedIn('loot:sidearm',it),d.sidearm);
  assert.equal(AMMO[it.ammoId].calibre,WEAPONS[it.id].calibre);
  assert(gunTag(d.id,false)<HUSHED);
  if(!d.sidearm) continue;
  assert(stock.includes(d.id) && stock.includes(it.ammoId));
  const inv=makeInventory();
  assert(stow({inv},it));
  assert.equal(inv.equip.sidearm,it);
  assert(!inv.equip.primary && !inv.equip.secondary);
  assert.equal(layOut(inv).parts.sidearm.items[0].item,it);
  assert(!fitsPart(it,makeItem('mod-stock')) && !fitsPart(it,makeItem('mod-grip')));
  assert.equal(!!it.magazine,!(WEAPONS[it.id].cylinder || d.id.startsWith('shotgun-')));
}
const inv=makeInventory(), e=inv.equip;
const main=e.primary=makeItem('carbine-marker'), other=e.secondary=makeItem('rifle-kestrel');
const side=e.sidearm=makeItem('pistol-fjord');
for (const [item,slot] of [[main,'sidearm'],[side,'secondary'],[other,'sidearm'],[side,'primary']]) {
  const before=structuredClone(inv);
  assert(moveItem({inv},item.uid,{c:'equip',slot}));
  assert.deepEqual(inv,before);
}
assert(keepForKit(inv,dumpRules()).has(side));
assert(!keepForKit(inv,dumpRules({sidearm:false})).has(side));
assert.equal(nextWeapon({inv,hand:'secondary'}),'sidearm');
assert.equal(nextWeapon({inv,hand:'sidearm'}),'primary');
assert.equal(nextWeapon({inv:{equip:{primary:main,sidearm:side}},hand:'primary'}),'sidearm');
assert.equal(nextWeapon({inv:{equip:{sidearm:side}},hand:'sidearm'}),null);
const rng=makeRng(54), found=new Set();
for(let n=0;n<180;n++) {
  const kit=makeKit('contractor',rng);
  if (kit.equip.sidearm) {
    assert(itemDef(kit.equip.sidearm.id).sidearm);
    found.add(kit.equip.sidearm.id);
  }
}
assert(found.size>3);
useStore({read(){},write(){}});
const profile=newProfile('Range');
delete profile.inv.equip.sidearm;
const old=profile.inv.equip.secondary=makeItem('pistol-mk3');
mend(profile);
assert.equal(profile.inv.equip.secondary.uid,old.uid);
assert.equal(profile.inv.equip.sidearm,null);
profile.inv.equip.sidearm=makeItem('smg-rattle');
mend(profile);
assert(!profile.inv.equip.sidearm && profile.returns.some(r=>r.items.some(i=>i.id==='smg-rattle')));

const actor=makeActor();
for(const source of ['bag','rig','pockets']) {
  actor.magSource=source;
  for(const mag of ['mag-','long-','reserve-']) {
    main.magazine=makeItem(mag+main.id);
    const reload=reloadWork(actor,main);
    for(const target of [side,other]) {
      const base=switchWork(actor,main,target);
      assert(target===side ? base<reload && base>.8*reload : base>reload);
      for(const gun of [main,target]) {
        for(const part of itemsWhere(d=>d.type==='mod' && fitsPart(gun,d))) {
          gun.mods[part.slot]=makeItem(part.id);
          const time=switchWork(actor,main,target);
          assert(time>base,part.id);
          if(target===side) assert(time<reload);
          delete gun.mods[part.slot];
        }
      }
    }
  }
}
// Measure a real drum reload, then compare both draws from the same kit.
function trial(slot,move=0) {
  const kit=structuredClone(inv), gun=kit.equip.primary;
  gun.mag=0;
  addToGrid(kit.pockets,makeItem('reserve-carbine-marker',{mag:60}));
  const raid=createRaid('checkpoint',54,{populate:false});
  const conn={id:1,send(){}}, p=joinRaid(raid,conn,'Range',{inv:kit});
  const ask=op=>raidAsk(raid,conn,op);
  let n=0;
  const step=buttons=>{
    acceptCommands(raid,conn,[{...emptyCommand(++n),mx:move,buttons}]);
    tickRaid(raid);
    assert(n<500);
  };
  if(!slot) {
    step(BTN.RELOAD);
    while(!gun.mag)step(0);
    assert.equal(gun.mag,60);
  } else {
    assert.equal(ask({op:'switch',slot}),null);
    assert.equal(p.actor.weapon,gun);
    assert(p.action && p.actor.busy);
    assert(ask({op:'switch',slot:'sidearm'}));
    assert(ask({op:'move',uid:gun.uid,to:{c:'equip',slot:'secondary'}}));
    while(p.action) {
      step(n%2 ? BTN.FIRE : BTN.RELOAD);
      assert.equal(p.stats.shots,0);
      assert(!p.actor.weapon.reloading);
    }
    assert(!p.actor.busy);
    assert.equal(p.actor.hand,slot);
    assert.equal(p.actor.weapon,kit.equip[slot]);
    step(0);step(BTN.FIRE);
    assert.equal(p.stats.shots,1);
    n-=2;
  }
  return n;
}
for(const move of [0,1]) {
  const times=['sidearm',null,'secondary'].map(slot=>trial(slot,move));
  console.log(move?'Walking':'Standing','draw / drum / sling (s)',times.map(t=>(t*SIM.DT).toFixed(2)));
  assert(times[0]<times[1] && times[1]<times[2]);
}
const solo=makeInventory();
solo.equip.sidearm=makeItem('revolver-marshal');
const raid=createRaid('checkpoint',55,{populate:false});
assert.equal(joinRaid(raid,{id:2,send(){}},'Solo',{inv:solo}).actor.hand,'sidearm');
const sim=practice({inv,stations:{}},main);
sim.switchTo('sidearm');
const expected=sim.swapping.time;
let ticks=0;
while(sim.swapping && ++ticks<300) sim.tick(emptyCommand(ticks,0));
assert.equal(sim.actor.hand,'sidearm');
assert(Math.abs(ticks*SIM.DT-expected)<SIM.DT);
console.log('Passed holster, loot, legacy saves, fittings, raid timing and range checks.');
