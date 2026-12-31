import assert from 'node:assert/strict';
import { TRADERS } from '../shared/data/traders.js';
import { AMMO,loadsFor } from '../shared/items/ammo.js';
import { WEAPONS,modEffects } from '../shared/items/weapons.js';
import { fitsMag,fitsPart,itemDef,makeItem } from '../shared/items/registry.js';
import { makeInventory,addToGrid,makeInvGrid,fitsSlot } from '../shared/items/inventory.js';
import { service } from '../shared/items/magazines.js';
import { makeActor } from '../shared/sim/actor.js';
import { reloadWork,switchWork } from '../shared/sim/weapon.js';
import { makeKit } from '../server/loot.js';
import { className } from '../shared/data/training.js';
import { makeRng } from '../shared/core/rng.js';

const stock=TRADERS.find(t=>t.id==='vessel').stock;
const tier=id=>stock.find(row=>row.includes(id))?.[0] || Infinity;
const lines=[
  ['5.56','mod-talon','carbine-talus','carbine-summit'],
  ['5.7','mod-skate','smg-shrew','smg-swift'],
  ['20g','mod-willow','shotgun-alder','shotgun-weir'],
  ['.338','mod-watch','rifle-cirque','rifle-spire'],
  ['6.8','mod-trestle','rifle-anvil','rifle-sleet'],
];
const actor=makeActor(), side=makeItem('pistol-mk3'), backup=makeItem('carbine-marker');
const seen=new Set(), rng=makeRng(71);
for(const role of ['scav','contractor','guard']) for(let i=0;i<1400;i++) {
  const gun=makeKit(role,rng).equip.primary;
  assert.equal(AMMO[gun.ammoId].calibre,WEAPONS[gun.id].calibre);
  seen.add(gun.id);
}
for(const [cal,part,...pair] of lines) {
  const loads=loadsFor(cal);
  assert(loads.length>=2);
  for(const load of loads) assert(tier(load.id)<=4);
  for(const [id,spec] of Object.entries(WEAPONS)) {
    // The long glass goes on every sniper rifle, whatever it fires.
    assert.equal(fitsPart({id},{id:part}),pair.includes(id)||part==='mod-watch'&&className(id)==='Sniper rifle',id);
    if(!pair.includes(id)) continue;
    const ctx={inv:makeInventory(),stash:makeInvGrid(9,9)};
    const gun=ctx.inv.equip.primary=makeItem(id), mod=makeItem(part);
    assert(seen.has(id) && tier(id)<=4 && tier(part)<=tier(id));
    assert.equal(spec.calibre,cal);
    assert(tier(gun.ammoId)<=tier(id));
    assert(fitsSlot('primary',gun) && fitsSlot('secondary',gun) && !fitsSlot('sidearm',gun));
    const reload=reloadWork(actor,gun)*(spec.shellTime ? spec.magSize : 1);
    const draw=switchWork(actor,gun,side);
    assert(addToGrid(ctx.stash,mod));
    assert.equal(service(ctx,{op:'fit',uid:gun.uid,part:mod.uid}),null);
    assert.notDeepEqual(modEffects(gun,itemDef),modEffects({},itemDef));
    assert(switchWork(actor,gun,side)>draw && switchWork(actor,gun,side)<reload);
    assert(switchWork(actor,gun,backup)>reload);
    if(cal==='20g') assert(!gun.magazine);
    else for(const prefix of ['mag-','long-','reserve-']) {
      const mag=makeItem(prefix+id);
      assert(tier(mag.id)<=tier(id) && fitsMag(gun,mag));
      assert(!fitsMag({id:pair.find(k=>k!==id)},mag));
    }
    assert.equal(service(ctx,{op:'load',uid:gun.uid,ammo:'9mm-ball'}),'Wrong calibre');
  }
}
console.log('All ten primaries, NPC kits, five paired parts, swap timing, ammo, magazines and unlocks passed.');
