import { anatomy, castBody } from './anatomy.js';
import { shoulderOf } from './actor.js';
/**
 * Projectiles.
 *
 * Real rounds stepped through the world, not hitscan. That costs more than a raycast and
 * buys the three things the game is actually about:
 *
 *   - travel time, so a shot at fifty metres can be dodged by someone who moved first;
 *   - penetration, so plywood is cover from being SEEN and not from being SHOT;
 *   - falloff, so range changes what a cartridge is worth without a separate table.
 *
 * A rifle round covers about thirty metres in one 30Hz tick - far further than a tile - so
 * every tick ray-marches the whole segment rather than teleporting the bullet from one
 * sample to the next. Skipping that is how you get bullets that pass through walls and
 * people at long range and only hit them up close.
 *
 * MATERIAL IS SPENT PER METRE, NOT PER TILE. Same rule as sound, for the same reason: a
 * shallow path through one wall passes through more material than a square-on one, and
 * charging per tile makes an angled shot mysteriously weaker. See shared/sim/sound.js.
 */

import { BALLISTICS, BODY, SIM, THIN_WALL } from '../tuning.js';
import { traverse } from './grid.js';
import { SHAPED, meets } from '../world/solids.js';
import { material, isSolid } from './materials.js';
import { ammo } from '../items/ammo.js';
import { wallsOf } from '../world/floors.js';
import { isHole } from './portal.js';

let nextProjectileId = 1;

/** Reset the projectile id counter. Tests only - ids are never persisted. */
export function resetProjectileIds() { nextProjectileId = 1; }

export function makeProjectile({
  x, y, z = 0, angle, ammoId, ownerId, velocityFactor = 1, tick = 0, targetZ = null, crossAt = 0,
}) {
  const round = ammo(ammoId);
  const speed = round.velocity * velocityFactor;
  return {
    id: nextProjectileId++,
    ownerId,
    ammoId,
    x, y,
    /** The storey this round is currently flying over. */
    z,
    /**
     * The storey it is trying to reach, or null for "stay where it was fired".
     *
     * A visible opening still gates travel to another storey. The shot's
     * vertical angle determines which parts it can strike on either side.
     * Without this a round fired horizontally would have to either always drop through
     * holes (so you could never shoot across a gallery) or never drop through them (so you
     * could never shoot down one). Neither is a game.
     */
    targetZ, crossAt,
    dx: Math.cos(angle),
    dy: Math.sin(angle),
    speed,
    muzzleSpeed: speed,
    velocityFactor,
    /** Penetration remaining. Spent passing through material. */
    pen: round.pen,
    /** True once the round has been through anything - it is no longer a precise shot. */
    throughCover: false,
    travelled: 0,
    bornTick: tick,
    alive: true,
    /** Where this tick's segment started, so the client can draw a tracer. */
    fromX: x, fromY: y,
  };
}

function entryDistance(mx,my,dx,dy,maxDist,r) {
  const along = mx*dx + my*dy;
  if (along < -r || along > maxDist+r) return Infinity;
  const perp2 = mx*mx + my*my - along*along;
  if (perp2 > r*r) return Infinity;
  return Math.max(0,along-Math.sqrt(Math.max(0,r*r-perp2)));
}

/**
 * Nearest actor whose body the segment passes through.
 *
 * Ignore the shooter: a round must not
 * immediately hit the person who fired it, since it spawns inside their body.
 */
export function firstActorHit(world, ox, oy, dx, dy, maxDist, ignoreId, z = 0, projectile = null) {
  let best = null;
  const r = BODY.RADIUS;

  for (const a of world.actors.values()) {
    if (a.id === ignoreId || !a.alive) continue;
    // A round only threatens people on the storey it is flying over. Crossing to another
    // one is an explicit transition through a hole - see stepProjectile.
    if ((a.z || 0) !== z) continue;

    // A cheap 2D rejection before building the target's 18 collision volumes.
    // The old circular targets are still used in the paper range and 2D probes.
    if (projectile?.height != null) {
      if (!Number.isFinite(entryDistance(a.x-ox,a.y-oy,dx,dy,maxDist,1.3))) continue;
      const h=projectile.height+projectile.slope*projectile.travelled;
      const hit=castBody([ox,oy,h],[dx,dy,projectile.slope],anatomy(world.map,a),best?.dist ?? maxDist);
      if (hit && (!best || hit.dist<best.dist)) best={actor:a,dist:hit.dist,part:hit.part,shape:hit.shape};
      continue;
    }
    // The torso remains at the feet. A leaning player also exposes a
    // smaller target above the open side of cover, subject to the same wall.
    const body = entryDistance(a.x-ox,a.y-oy,dx,dy,maxDist,r);
    const head = a.peek && shoulderOf(a);
    const hitAt = head ? Math.min(body,entryDistance(head.x-ox,head.y-oy,dx,dy,maxDist,BODY.HEAD_RADIUS)) : body;
    if (Number.isFinite(hitAt) && hitAt <= maxDist && (!best || hitAt < best.dist)) best = {actor:a,dist:hitAt};
  }
  return best;
}

/**
 * Walk the segment through geometry, spending penetration per metre of material.
 *
 * Returns where the round stopped, or null if it made it the whole way. Also reports how
 * much material it went through, which is what tells the caller whether the round is still
 * a precise shot.
 *
 * `flight` is { height, slope } of the round where it starts. With it, a tree is as wide as its trunk and a crate as high as
 * its lid (shared/world/solids.js). Without it, as on the flat practice range, a square is a square.
 */
export function traceGeometry(grid, ox, oy, dx, dy, maxDist, pen, flight = null) {
  let remaining = pen;
  let solidMetres = 0;
  let prevDist = 0;
  let prevMat = null;
  let prevN = [0, 0];
  let first = true;
  let stop = null;

  let prevTile = [0, 0];
  const real = flight && grid.shape;

  const spend = (mat, from, to) => {
    if (real && mat && SHAPED.has(mat.id)) return meets(grid, ...prevTile, ox, oy, dx, dy, from, to, flight).some(([a, b]) => charge(mat, a, b, mat.dense));
    return charge(mat, from, to, mat && grid.parts?.[prevTile[1] * grid.w + prevTile[0]] ? mat.stop * THIN_WALL : mat?.stop);
  };
  const charge = (mat, from, to, perMetre) => {
    if (!mat || !isSolid(mat.id)) return false;
    const metres = to - from;
    if (metres <= 0) return false;

    solidMetres += metres;
    if (perMetre === Infinity) {
      stop = { dist: from, mat, reason: 'impenetrable', n: prevN };
      return true;
    }
    const cost = perMetre * metres;
    if (cost >= remaining) {
      // Ran out inside the material - work out exactly where it came to rest.
      const reachable = remaining / perMetre;
      remaining = 0;
      stop = { dist: from + reachable, mat, reason: 'spent', n: prevN };
      return true;
    }
    remaining -= cost;
    return false;
  };

  traverse(grid, ox, oy, dx, dy, maxDist, (tx, ty, matId, dist, nx, ny) => {
    if (!first && spend(prevMat, prevDist, dist)) return false;
    first = false;
    prevDist = dist;
    prevMat = material(matId);
    prevN = [nx, ny];
    prevTile = [tx, ty];
    return true;
  });

  if (!stop) spend(prevMat, prevDist, maxDist);

  return {
    stop,
    penLeft: remaining,
    solidMetres,
    /** Fraction of penetration spent on the way. Drives the velocity loss. */
    spentFraction: pen > 0 ? (pen - remaining) / pen : 0,
  };
}

/**
 * Advance one projectile by one tick.
 *
 * `onHit(actor, projectile)` is called when it strikes a body; the caller decides what that
 * means, because damage belongs in rules/damage.js and not here. Returns an outcome record
 * for the event stream.
 */
export function stepProjectile(world, p, dt = SIM.DT) {
  if (!p.alive) return null;

  if (world.tick - p.bornTick > BALLISTICS.MAX_LIFE_TICKS
      || p.travelled > BALLISTICS.MAX_RANGE) {
    p.alive = false;
    return { kind: 'expire', x: p.x, y: p.y };
  }

  const step = Math.min(p.speed * dt, BALLISTICS.MAX_RANGE - p.travelled);
  if (step <= 0) { p.alive = false; return { kind: 'expire', x: p.x, y: p.y }; }

  p.fromX = p.x; p.fromY = p.y;
  p.fromZ = p.z;

  const grid = wallsOf(world.map, p.z);

  // Geometry and bodies are resolved against the SAME segment, and whichever comes first
  // wins. Doing walls first and then bodies would let a round kill somebody standing behind
  // a wall it had already stopped in.
  const flight = p.height != null ? { height: p.height + p.slope * p.travelled, slope: p.slope } : null;
  const geo = traceGeometry(grid, p.x, p.y, p.dx, p.dy, step, p.pen, flight);
  const wallDist = geo.stop ? geo.stop.dist : Infinity;
  const actorHit = firstActorHit(world, p.x, p.y, p.dx, p.dy, Math.min(step, wallDist), p.ownerId, p.z, p);

  // A round headed for another storey changes floors at the hole its target was seen through - but
  // only if it gets there before it hits a wall or a body on this floor, which is what stops it
  // teleporting through the person standing in front of the hole.
  if (p.targetZ !== null && p.targetZ !== p.z) {
    const upper = world.map.floors[Math.max(p.z, p.targetZ)], reach = Math.min(step, wallDist, actorHit ? actorHit.dist : Infinity);
    for (let d = Math.max(0, p.crossAt - p.travelled); d <= reach; d += 0.1) {
      const x = p.x + p.dx * d, y = p.y + p.dy * d;
      if (!isHole(upper, Math.floor(x), Math.floor(y))) continue;
      p.x = x; p.y = y;
      p.z += Math.sign(p.targetZ - p.z);
      p.travelled += d;
      applyTravel(p, d, null);
      // Coming through a hole is not a precise shot any more.
      p.throughCover = true;
      return null;
    }
  }

  if (actorHit && actorHit.dist <= wallDist) {
    p.hitPart = actorHit.part;
    if (actorHit.part==='head') {
      const {start,r}=actorHit.shape;
      p.headOffset = (p.height+p.slope*(p.travelled+actorHit.dist)-start[2])/r;
    }
    p.x += p.dx * actorHit.dist;
    p.y += p.dy * actorHit.dist;
    p.travelled += actorHit.dist;
    // Charge the round only for material it met BEFORE the body. `geo` covers the whole
    // step, up to thirty metres, so using it here made the wall BEHIND a target soak up the
    // damage: standing in front of plywood worked as body armour.
    applyTravel(p, actorHit.dist, traceGeometry(grid, p.x - p.dx * actorHit.dist,
      p.y - p.dy * actorHit.dist, p.dx, p.dy, actorHit.dist, p.pen, flight));
    p.alive = false;
    return { kind: 'actor', actor: actorHit.actor, x: p.x, y: p.y };
  }

  if (geo.stop && skips(world, p, geo.stop)) {
    // Skidded off. Stop just short of the face so the next step does not begin inside it.
    const d = Math.max(0, geo.stop.dist - 0.02);
    p.x += p.dx * d; p.y += p.dy * d;
    p.travelled += d;
    const [nx, ny] = geo.stop.n;
    const dot = p.dx * nx + p.dy * ny;
    p.dx -= 2 * dot * nx; p.dy -= 2 * dot * ny;
    p.speed *= BALLISTICS.RICOCHET_SPEED_KEEP;
    p.bounced = true;
    p.throughCover = true;
    return { kind: 'ricochet', mat: geo.stop.mat, x: p.x, y: p.y };
  }

  if (geo.stop) {
    p.x += p.dx * geo.stop.dist;
    p.y += p.dy * geo.stop.dist;
    p.travelled += geo.stop.dist;
    p.alive = false;
    return { kind: 'wall', mat: geo.stop.mat, reason: geo.stop.reason, x: p.x, y: p.y };
  }

  // Made it through the whole step, possibly having gone through something on the way.
  p.x += p.dx * step;
  p.y += p.dy * step;
  p.travelled += step;
  applyTravel(p, step, geo);

  if (p.speed < p.muzzleSpeed * BALLISTICS.SPENT_VELOCITY) {
    p.alive = false;
    return { kind: 'spent', x: p.x, y: p.y };
  }
  return null;
}

/** Does this round glance off instead of stopping? Hard faces, shallow angles, once each. */
function skips(world, p, stop) {
  if (p.bounced || stop.reason !== 'impenetrable') return false;
  const [nx, ny] = stop.n;
  const angle = Math.asin(Math.min(1, Math.abs(p.dx * nx + p.dy * ny)));
  if (nx === 0 && ny === 0) return false;
  return angle < BALLISTICS.RICOCHET_MAX_ANGLE
    && world.rng.chance(ammo(p.ammoId).ricochet * (1 - angle / BALLISTICS.RICOCHET_MAX_ANGLE) * 2);
}

/** Air drag over the distance flown, plus whatever the material took out of it. */
function applyTravel(p, distance, geo) {
  p.speed *= Math.pow(BALLISTICS.DRAG_PER_METRE, distance);

  if (geo && geo.spentFraction > 0) {
    p.pen = geo.penLeft;
    p.throughCover = true;
    // Losing penetration costs velocity in proportion - but never all of it, or shooting
    // through cover would be pointless even when the round clearly got through.
    p.speed *= Math.max(BALLISTICS.MIN_SPEED_AFTER_WALL, 1 - geo.spentFraction);
  }
}

/**
 * Step every projectile in the world. Returns the outcomes for the event stream.
 *
 * Dead projectiles are compacted out here rather than spliced during iteration, because
 * removing from an array you are walking is how you skip every other element.
 */
export function stepProjectiles(world, onActorHit, dt = SIM.DT, onSegment = null) {
  const events = [];
  if (!world.projectiles.length) return events;

  for (const p of world.projectiles) {
    const out = stepProjectile(world, p, dt);
    if (onSegment) onSegment(p);
    if (!out) continue;

    if (out.kind === 'actor') {
      const record = onActorHit ? onActorHit(out.actor, p) : null;
      events.push({ kind: 'hit', x: out.x, y: out.y, projectile: p, record });
    } else if (out.kind === 'wall' || out.kind === 'ricochet') {
      events.push({ kind: 'impact', x: out.x, y: out.y, mat: out.mat.id, projectile: p });
    } else {
      events.push({ kind: 'spent', x: out.x, y: out.y, projectile: p });
    }
  }

  world.projectiles = world.projectiles.filter((p) => p.alive);
  return events;
}
