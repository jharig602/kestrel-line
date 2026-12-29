/**
 * Lag compensation.
 *
 * THE PROBLEM. A client draws other players interpolated into the past - about 107ms of
 * interpolation delay, plus half its ping in transit. So the moment a player pulls the
 * trigger, the world they are aiming at is a fifth of a second stale. Resolve that shot
 * against the present and every player has to lead every target by an amount that depends
 * on their connection, which is unlearnable and feels like the game is lying to them.
 *
 * THE FIX. Put the world back to how the shooter saw it, resolve the shot there, and let it
 * catch up. Every actor keeps a short ring of where it has been; firing rewinds the others
 * into that history and then fast-forwards the round tick by tick until it reaches the
 * present. If it connects on the way, it connects against a position that player really
 * occupied.
 *
 * THE COST, STATED PLAINLY. Lag compensation always takes something from the victim: you
 * can be shot after you believe you have reached cover, because at the moment the shooter
 * fired you had not. That is the trade every online shooter makes, and the alternative -
 * making the shooter lead by their own ping - is worse. What matters is bounding it, which
 * is what BALLISTICS.MAX_REWIND_TICKS does.
 *
 * THE REWIND AMOUNT IS COMPUTED BY THE SERVER, NEVER SENT BY THE CLIENT. The client knows
 * its own interpolation delay exactly and could report a more precise figure - and a
 * modified client could then claim half a second and shoot people who had long since walked
 * away. The server measures round-trip time itself, and the interpolation delay is a shared
 * constant, so it can work this out without trusting anybody.
 */

import { SIM, NET, VIEW, BALLISTICS } from '../shared/tuning.js';

/** Ticks of history kept. One spare tick past the cap so a lookup can never fall off. */
const HISTORY_TICKS = BALLISTICS.MAX_REWIND_TICKS + 2;

export function makeHistory() {
  return { ring: new Array(HISTORY_TICKS).fill(null), newest: -1 };
}

/** Record where every actor is this tick. Called once per tick, after the world steps. */
export function recordHistory(raid) {
  const world = raid.world;
  const slot = world.tick % HISTORY_TICKS;
  const frame = [];
  for (const a of world.actors.values()) {
    frame.push({ id: a.id, x: a.x, y: a.y, z: a.z, aim: a.aim, peek: a.peek, stance: a.stance, alive: a.alive });
  }
  raid.history.ring[slot] = { tick: world.tick, actors: frame };
  raid.history.newest = world.tick;
}

/** The recorded frame for a tick, or null if it has aged out. */
export function frameAt(raid, tick) {
  if (tick < 0) return null;
  const f = raid.history.ring[tick % HISTORY_TICKS];
  return f && f.tick === tick ? f : null;
}

/**
 * How far back this player's view is, in ticks.
 *
 * Two components, both of which the server can work out for itself:
 *   - half the round trip, which is how stale the last snapshot was when it arrived;
 *   - the client's interpolation delay, which is a shared constant.
 */
export function rewindTicksFor(conn) {
  const halfTripSeconds = Math.max(0, conn.rtt || 0) / 2000;
  const interpSeconds = VIEW.INTERP_DELAY_SNAPSHOTS / NET.SNAPSHOT_HZ;
  const ticks = Math.round((halfTripSeconds + interpSeconds) * SIM.HZ);
  return Math.max(0, Math.min(BALLISTICS.MAX_REWIND_TICKS, ticks));
}

/**
 * Run `fn` with every actor except `exceptId` moved to where it was at `tick`.
 *
 * Positions are restored afterwards no matter what happens inside, because leaving the
 * world rewound would teleport everybody into the past permanently - the kind of bug that
 * looks like the physics has broken rather than like a mistake in the netcode.
 */
export function withWorldAt(raid, tick, exceptId, fn) {
  const frame = frameAt(raid, tick);
  if (!frame) return fn();

  const world = raid.world;
  const saved = [];

  for (const rec of frame.actors) {
    const a = world.actors.get(rec.id);
    if (!a || a.id === exceptId) continue;
    saved.push({ a, x: a.x, y: a.y, z: a.z, aim: a.aim, peek: a.peek, stance: a.stance });
    a.x = rec.x; a.y = rec.y; a.z = rec.z; a.stance = rec.stance; a.peek = rec.peek; a.aim = rec.aim;
  }

  try {
    return fn();
  } finally {
    for (const s of saved) { s.a.x = s.x; s.a.y = s.y; s.a.z = s.z; s.a.stance = s.stance; s.a.peek = s.peek; s.a.aim = s.aim; }
  }
}
