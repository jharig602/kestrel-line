import { signature } from './reportTone.js';
import { gunHeight } from './anatomy.js';
import { shoulderOf } from './actor.js';
// Ballistics shared by the local practice yard and the raid. Only the
// server supplies rewind, cross-floor routing and near-miss reactions.
import { SOUND, ACTION } from '../tuning.js';
import { makeProjectile } from './ballistics.js';
import { makeSound, gunshotLoudness, NOISE } from './sound.js';
import { spreadOf, muzzleOf } from './weapon.js';
import { weapon, gunTag, modEffects, jamChance, WEAR_PER_SHOT } from '../items/weapons.js';
import { itemDef } from '../items/registry.js';
import { ammo } from '../items/ammo.js';
import { EVENT } from '../net/protocol.js';

export function onFire(raid, actor, cmd, other = null, advance = null) {
  const world = raid.world;
  const def = weapon(actor.weapon.id);
  const [mx, my] = muzzleOf(actor,world.map?.floors?.[actor.z]?.walls);
  // A mixed magazine may already point at another load after popRound.
  const round = ammo(actor.weapon.firedAmmo || actor.weapon.ammoId);
  const spread = spreadOf(actor, cmd, round.id);

  // A gunshot is the loudest thing in the game by a wide margin: firing tells most of the
  // map roughly where you are. A suppressor is the one thing that changes that.
  const w = actor.weapon;
  const loud = modEffects(w, itemDef).loud * (round.loud || 1);
  world.sounds.push(Object.assign(
    makeSound(NOISE.GUNSHOT, mx, my, actor.z, gunshotLoudness(def.calibre) * loud, actor.id, world.tick),
    { tag: gunTag(def.id, loud < 0.6), aim: actor.aim,
      tone:signature(def,round,w.mods?.muzzle ? itemDef(w.mods.muzzle.id) : def.hush ? { loud: def.hush } : null) },
  ));

  actor.firedAt = world.tick;
  if (actor.fallen) actor.floorShot = world.tick;
  // Wear, and the stoppages that come with it. Both are the server's roll.
  const field=actor.kind==='player'&&actor.inv&&!raid.practice;
  const stress=field?(actor.training?.wear||1)*(round.tracer?1.15:round.pen>=40?1.08:1):1;
  w.durability = Math.max(0,w.durability-WEAR_PER_SHOT*stress);
  if(field)w.fouling=Math.min(100,(w.fouling||0)+.38*stress);
  // The reload control starts clearance on a live contractor. Practice and AI
  // retain the existing timed recovery.
  if(world.rng.chance(jamChance(w,round)))w.jam=field?9:ACTION.JAM_TIME;

  // Keep one skill/accuracy credit even if pellets arrive on different ticks.
  const volley = actor.kind==='player' ? {hit:false} : null;
  for (let i = 0; i < (round.single ? 1 : def.pellets > 1 && round.pellets || def.pellets); i++) {
    // Each pellet gets its own roll, which is what makes a shotgun a shotgun rather than a
    // rifle that fires eight identical rounds along one line.
    const lateral = world.rng.next() * 2 - 1;
    const angle = actor.aim + lateral * spread;
    const p = makeProjectile({
      x: mx, y: my, z: actor.z, angle,
      ammoId: round.id,
      ownerId: actor.id,
      velocityFactor: def.velocityFactor,
      tick: world.tick,
      ...other,
    });

    if (!raid.practice) {
      // Preserve the horizontal distribution and keep vertical error inside
      // the same cone. Every pellet flies independently from the firing shoulder.
      const vertical = (world.rng.next()*2-1)*Math.sqrt(1-lateral*lateral)*spread;
      const shoulder = shoulderOf(actor);
      p.slope = Math.tan(Math.max(-1.5, Math.min(1.5,(cmd.pitch || 0)+vertical)));
      p.height = gunHeight(world.map,actor) + p.slope*Math.hypot(mx-shoulder.x,my-shoulder.y);
    }
    p.weaponId = w.id; p.volley = volley; if (def.pierce) p.pen *= def.pierce;
    p.shotX = mx; p.shotY = my;
    advance?.(p);
    if (p.alive) world.projectiles.push(p);
  }
}

/** One tick of a round's flight. The raid clips this to what each player can see. */
export function onSegment(raid, passing = null) {
  return (p) => {
    const event = {
      kind: EVENT.SHOT, x: p.fromX, y: p.fromY, z: p.fromZ, x2: p.x, y2: p.y,
      slow:p.speed<=343, tracer: ammo(p.ammoId).tracer, shooterId: p.ownerId, first: !p.drawn,
    };
    raid.events.push(event);
    p.drawn = true;
    passing?.(raid, p, event);
  };
}

/** A round striking geometry: a mark on the wall, and a small noise. */
export function wallImpact(raid, projectile, out) {
  raid.events.push({
    kind: EVENT.IMPACT,
    x: out.x, y: out.y, z: projectile.z || 0, dir: Math.atan2(-projectile.dy, -projectile.dx),
    mat: out.mat ? out.mat.id : 0,
    shooterId: projectile.ownerId,
  });
  const sound = makeSound(NOISE.IMPACT, out.x, out.y, projectile.z || 0,
    SOUND.IMPACT_LOUDNESS, projectile.ownerId, raid.world.tick);
  sound.tag = out.mat?.id || 0;
  raid.world.sounds.push(sound);
}

/** The hook stepProjectiles calls for every non-body outcome. */
export function onProjectileEvent(raid) {
  return (e) => {
    if (e.kind === 'impact') {
      wallImpact(raid, e.projectile, { x: e.x, y: e.y, mat: { id: e.mat } });
    }
    // 'hit' events were already recorded by onActorHit; 'spent' rounds simply stop.
  };
}
