import { makeActor } from '../shared/sim/actor.js';
import { BTN } from '../shared/sim/commands.js';
import { stepWeapon, spreadOf } from '../shared/sim/weapon.js';
import { weapon, modEffects } from '../shared/items/weapons.js';
import { capacityOf, itemDef } from '../shared/items/registry.js';
import { SIM } from '../shared/tuning.js';

// A private actor with infinite practice refills. No connection, item writes,
// profile events, experience, raid timer or durability changes.
export function practice(item, random = Math.random) {
  const gun = structuredClone(item);
  if (gun.magazine === null) gun.magazine = { id:itemDef(gun.id).magId };
  const capacity = capacityOf(gun), spec = weapon(gun.id);
  Object.assign(gun, { mag:capacity, cooldown:0, reloading:0, triggerHeld:false,
    jam:0, recoil:0, loaded:0, sinceShot:999 });
  const actor = makeActor({ weapon:gun });
  const fx = modEffects(gun,itemDef);
  const score = { shots:0, hits:0, points:0 };
  const cmd = { buttons:0 };
  return { gun, spec, capacity, fx, score,
    spread: ads => spreadOf(actor,{buttons:ads?BTN.ADS:0}),
    tick({ fire, reload, ads, offsetX, offsetY, distance }) {
      cmd.buttons = (fire?BTN.FIRE:0) | (reload?BTN.RELOAD:0) | (ads?BTN.ADS:0);
      if (!stepWeapon(actor,cmd,SIM.DT)) return null;
      const cone = spreadOf(actor,cmd), holes = [];
      let best = 0;
      for (let i=0;i<spec.pellets;i++) {
        const scatter = () => Math.tan((random()*2-1)*cone)*distance;
        const x = offsetX+scatter(), y = offsetY+scatter(), r = Math.hypot(x,y);
        if (r <= .5) best = Math.max(best,10-Math.floor(r*18));
        holes.push({ x,y });
      }
      score.shots++; score.hits += Number(best>0); score.points += best;
      return { holes, best };
    },
  };
}
