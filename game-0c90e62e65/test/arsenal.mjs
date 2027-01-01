// Box-fed shotguns load like a rifle, shells hold what they say, quiet rounds are quiet, and somebody hit by a burning round burns.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { setLight } from '../server/burning.js';
import { ITEMS, defaultAmmo, makeItem } from '../shared/items/registry.js';
import { AMMO, loadsFor } from '../shared/items/ammo.js';
import { HUSHED, WEAPONS, gunTag, weaponIds } from '../shared/items/weapons.js';
import { onFire } from '../shared/sim/shots.js';
import { emptyCommand } from '../shared/sim/commands.js';
import { STANCE } from '../shared/sim/actor.js';
import { BURN, SIM } from '../shared/tuning.js';
import { GUNS } from '../client/synth.js';
import { weaponLengths } from '../client/render/people.js';
import { finishes } from '../client/ui/fieldModels.js';

assert(weaponIds().length < HUSHED, 'a gun with a can on must not sound like another gun');
assert.equal(new Set(weaponIds().flatMap((id) => [gunTag(id, false), gunTag(id, true)])).size, weaponIds().length * 2);
for (const [id, d] of Object.entries(WEAPONS)) {
  assert(GUNS[id] && weaponLengths[id] && finishes[id], `${id} has a sound, a length and a look`);
  const box = !(d.pellets > 1 && !d.boxed) && !d.cylinder && !d.shellTime; assert.equal(!!ITEMS[id].magId, box, `${id} has magazines if it takes them`);
  if (d.boxed) assert(!d.shellTime && ITEMS[ITEMS[id].reserveId].capacity === d.magSize * 2, `${id} fills up at once`);
  assert(AMMO[defaultAmmo(id)], id);
}
for (const cal of new Set(Object.values(WEAPONS).map((d) => d.calibre))) {
  if (cal === '.38 Special') { assert(loadsFor(cal).length >= 2); continue; }   // +P is simply the dearer one
  const loads = loadsFor(cal); assert(loads.length >= 2, `${cal} leaves you a choice`);
  // Hurts most and goes through most are never the same round, except where the shell is a slug.
  for (const one of [true, false]) { const l = loads.filter((a) => !!a.single === one); if (l.length > 1) assert.notEqual(l.toSorted((a, b) => b.damage - a.damage)[0], l.toSorted((a, b) => b.pen - a.pen)[0], cal); }
}

const raid = createRaid('checkpoint', 5, { populate: true }); tickRaid(raid);
const [shooter, target] = raid.bots.map((b) => b.actor);
const fire = (gun, load) => { const w = shooter.weapon = makeItem(gun); w.ammoId = load; const from = raid.world.projectiles.length, heard = raid.world.sounds.length; onFire(raid, shooter, emptyCommand(0, shooter.aim)); return [raid.world.projectiles.slice(from).length, raid.world.sounds[heard].loudness]; };
assert.equal(fire('shotgun-sluice', '12g-buck')[0], 8); assert.equal(fire('shotgun-sluice', '12g-magnum')[0], 9); assert.equal(fire('shotgun-sluice', '12g-ap')[0], 1);
assert.equal(fire('rifle-kestrel', '762-fire')[0], 1, 'a rifle fires one of anything');
assert(fire('carbine-rook', '300-sub')[1] < fire('carbine-rook', '300-ball')[1] * 0.6, 'subsonic is quieter');
raid.world.projectiles.length = 0;

const burn = (stance) => {
  Object.assign(target, { stance }); for (const p of Object.values(target.health.parts)) Object.assign(p, { hp: p.max, bleed: 0 });
  const all = () => Object.values(target.health.parts).reduce((n, p) => n + p.hp, 0), was = all();
  setLight(raid, target, { ownerId: shooter.id, weaponId: 'shotgun-sluice', ammoId: '12g-fire', shotX: 0, shotY: 0 }, { part: 'thorax' in target.health.parts ? 'thorax' : Object.keys(target.health.parts)[7] });
  const every = raid.bots; raid.bots = []; let k = 0; for (; k < 10 * SIM.HZ && target.burning; k++) { target.stance = stance; tickRaid(raid); } raid.bots = every;
  return [k / SIM.HZ, was - all()];
};
const [up, hurt] = burn(STANCE.STAND), [down] = burn(STANCE.PRONE);
assert(up >= BURN.SECONDS - 0.2 && up < BURN.SECONDS + 0.6, `it goes out by itself, ${up} s`); assert(hurt >= BURN.SECONDS / BURN.EVERY * BURN.DAMAGE - 5, `and it hurts, ${hurt}`);
assert(down < up * 0.7, `sooner lying down, ${down} s`);
console.log(`${weaponIds().length} guns, ${Object.keys(AMMO).length} loads. On fire for ${up.toFixed(1)} s, ${hurt.toFixed(0)} points, ${down.toFixed(1)} s lying down`);
