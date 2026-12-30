/**
 * Somebody who is on fire. A round that burns sets light to their clothes, and it goes out by itself after a few seconds, or in half the
 * time for whoever gets down in the snow. It hurts where they were hit and never opens a wound. Everybody alike: you, them and the locals.
 */
import { BURN, SIM } from '../shared/tuning.js';
import { damagePart } from '../shared/sim/health.js';
import { STANCE } from '../shared/sim/actor.js';
import { EVENT } from '../shared/net/protocol.js';

export function setLight(raid, target, round, record) {
  if (!target.health?.alive) return;
  const tick = raid.world.tick, by = raid.world.actors.get(round.ownerId);
  target.burning = {
    left: BURN.SECONDS, next: target.burning?.next ?? tick + BURN.EVERY * SIM.HZ, part: record.part,
    by: { id: round.ownerId, name: by?.name, kind: by?.kind, boss: by?.bossId || null, weaponId: round.weaponId, ammoId: round.ammoId, part: record.part,
      metres: Math.hypot(target.x - round.shotX, target.y - round.shotY), blocked: false, throughCover: round.throughCover },
  };
}

export function stepBurning(raid) {
  const { world } = raid;
  for (const a of world.actors.values()) {
    const b = a.burning; if (!b) continue;
    if (!a.alive || !a.health?.alive) { a.burning = null; continue; }
    if (world.tick < b.next) continue;
    b.next = world.tick + BURN.EVERY * SIM.HZ; b.left -= BURN.EVERY * (a.stance === STANCE.PRONE ? 2 : 1);
    const { dealt, spilled, killed } = damagePart(a.health, b.part, BURN.DAMAGE, world.rng, { blunt: true });
    const p = raid.drivers.get(b.by.id); if (p?.conn && p.actor !== a) p.stats.damage += dealt || spilled || 0;
    world.actors.get(a.id).painGrunt = true;
    raid.events.push({ kind: EVENT.BURN, x: a.x, y: a.y, z: a.z });
    if (killed) a.killer ||= b.by;
    if (b.left <= 0 || killed) a.burning = null;
  }
}
