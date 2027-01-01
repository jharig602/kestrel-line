import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import { bestFit, pattern, chance, ranges, trials } from '../tools/range.mjs';
import { weapon, weaponIds, playerWeapon } from '../shared/items/weapons.js';
import { fitsPart, itemDef } from '../shared/items/registry.js';
import { classOf } from '../shared/data/training.js';
import { firstActorHit } from '../shared/sim/ballistics.js';
import { makeActor } from '../shared/sim/actor.js';
import { muzzleOf } from '../shared/sim/weapon.js';

const average = (s,m,n)=>s.slice(0,n).reduce((a,b)=>a+chance(m,b.still),0)/Math.min(s.length,n);
for (const id of weaponIds()) {
  const def=weapon(id), player=playerWeapon(id), smg=classOf(id)==='smg';
  const bare=pattern(id,1), max=pattern(id,10);
  assert.equal(bare.length,def.magSize,id);
  assert.equal(bare[0].tick,0);
  assert(bare.every((s,i)=>s.round && s.still>0 && (i===0 || s.tick>bare[i-1].tick)));
  assert(max[0].still<bare[0].still);
  assert.equal(player,def);
  if (!smg) continue;
  const bot=pattern(id,1,{},Infinity,'scav');
  assert.deepEqual(bot,pattern(id,1,{},Infinity,'contractor'));
  assert.equal(player.rpm,def.rpm);
  assert.equal(player.calibre,def.calibre);
  assert.deepEqual(bot,bare,id);
  assert.equal(def.sightControl,.54);
  assert(average(bare,20,3)>.60 && average(bare,45,3)<.45,id);
  for(const level of [1,10]) {
    const mods=bestFit(id,level), built=pattern(id,level,mods);
    for(const kind of ['scav','contractor','guard','boss','hire'])
      assert.deepEqual(pattern(id,level,mods,Infinity,kind),built,id+' '+kind);
    for(const [slot,m] of Object.entries(mods)) {
      assert.equal(itemDef(m.id).slot,slot);
      assert(fitsPart({id},m));
    }
    assert(average(built,25,10)>average(level===1?bare:max,25,10));
  }
}

// Cross-check the analytical angle against rays on either side of the tangent.
const ox=muzzleOf(makeActor())[0];
for (const x of ranges) {
  const world={actors:new Map([[2,makeActor({id:2,x})]])};
  const edge=chance(x,1);
  for(const f of [.999,1.001]) {
    const hit=firstActorHit(world,ox,0,Math.cos(f*edge),Math.sin(f*edge),x+1,1);
    assert.equal(!!hit,f<1);
  }
}
const id='smg-rattle', shots=pattern(id,1);
const [ms,rate]=trials(shots,id,20,false,250);
const [slow,protectedRate]=trials(shots,id,20,true,250);
assert(ms>0 && rate>60 && slow===null && protectedRate<rate);
assert.deepEqual(trials(shots,id,20,false,250),[ms,rate]);
// The range has no furniture. A loop over it without asking stopped the range's whole HUD in v2.46 and v2.47.
assert(!/of game\.map\.furniture\)/.test(readFileSync(new URL('../client/main.js',import.meta.url),'utf8')),'the range has no map.furniture');
console.log('All-actor handling, range geometry, legal builds and paired TTK checks passed.');
