/**
 * What squadmates can do for each other out there: get somebody up, patch them, point at things, and watch when it is over for you.
 *
 * DOWN, NOT DEAD. While somebody in your squad is still on their feet, what would have killed you puts you on the ground instead,
 * unless it was your head. You can crawl and you can point, and that is all. They have SQUAD.DOWN seconds, less each time, to get
 * to you, and the clock stands still while they are at it. With nobody left to come for you there is nothing to wait for.
 * Alone, none of this exists. shared/sim/health.js decides that you fall; this decides what happens after.
 */
import { SQUAD, SIM, ACTION, HEALTH } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { isVital } from '../shared/sim/health.js';
import { PARTS } from '../shared/items/armour.js';
import { canTouch } from '../shared/sim/vision.js';

export const crewOf = (raid, p) => (p.squad ? [...raid.players.values()].filter((q) => q !== p && q.squad === p.squad) : []);
/** Out there and on their feet. */
export const able = (q) => !q.over && q.actor.alive && !q.actor.health.down;
export const isDown = (p) => !p.over && p.actor.alive && p.actor.health.down;
const say = (p, text, soft = false) => p.conn.send({ t: S2C.NOTE, text, soft });
const lifterOf = (raid, p) => crewOf(raid, p).find((q) => q.action?.kind === 'lift' && q.action.id === p.actor.id);

/** Once a tick for each player. `drop()` empties their hands. */
export function stepDown(raid, p, drop) {
  const h = p.actor.health, crew = crewOf(raid, p);
  if (!h.down) { p.down = null; h.mercy = p.falls < SQUAD.DOWN.length && crew.some(able); return; }
  if (!p.down) {
    p.down = { left: SQUAD.DOWN[p.falls++] }; drop();
    for (const q of crew) if (!q.over) say(q, `${p.name} is down. Get to them`);
  }
  if (!lifterOf(raid, p)) p.down.left -= SIM.DT;
  if (p.down.left > 0 && crew.some(able)) return;
  h.down = false; h.alive = false; h.causeOfDeath ||= 'thorax';
}

/** Whoever they mean, if they are one of theirs and in reach. */
export function mateAt(raid, p, id, reach = ACTION.REACH) {
  const q = crewOf(raid, p).find((x) => x.actor.id === id);
  return q && !q.over && q.actor.alive && canTouch(raid.map, p.actor, q.actor, reach) ? q : null;
}
/** Up, and in no state for another one. */
export function raise(p, q) {
  const h = q.actor.health; h.down = false; h.grace = 0; q.down = null; q.actor.fellTo = null;
  for (const part of PARTS) if (isVital(part)) h.parts[part].hp = Math.max(h.parts[part].hp, h.parts[part].max * HEALTH.LIFTED);
  say(q, `${p.name} got you up. You are in a bad way`, true); say(p, `${q.name} is up`, true);
}

/** Point at a place. Only ever a place: a mark says nothing the one who made it was not already looking at. */
export function mark(raid, p, m) {
  const a = p.actor, t = raid.world.tick / SIM.HZ;
  if (!p.squad) return 'There is nobody to show';
  if (!Number.isFinite(m.x) || !Number.isFinite(m.y) || Math.hypot(m.x - a.x, m.y - a.y) > SQUAD.MARK_REACH) return 'Too far away';
  p.marks = (p.marks || []).filter((x) => t - x < 4); if (p.marks.length >= SQUAD.MARKS) return null;
  p.marks.push(t);
  for (const q of [p, ...crewOf(raid, p)]) q.conn.send({ t: S2C.MARK, n: p.place, x: m.x, y: m.y, z: a.z, foe: m.foe ? 1 : 0 });
  return null;
}

/** It is over for you and not for them. Asking again moves on to the next one. */
export function watch(raid, p) {
  if (!p.over) return 'Not while you are out there';
  const all = crewOf(raid, p).filter((q) => !q.over && q.actor.alive).sort((a, b) => a.place - b.place), now = all.indexOf(p.watching);
  look(p, all[(now + 1) % all.length] || null);
  return p.watching ? null : 'Nobody is left out there';
}
function look(p, q) {
  p.watching = q; if (q) q.dirty = true; p.conn.send({ t: S2C.WATCH, id: q ? q.actor.id : null, name: q?.name, n: q?.place });
}
/** Whose eyes this player sees through. Once the one they were watching is done, somebody else, or nobody. */
export function eyesOf(raid, p) {
  if (!p.watching) return p;
  if (p.watching.over || !p.watching.actor.alive) { const q = crewOf(raid, p).find((x) => !x.over && x.actor.alive); look(p, q || null); }
  return p.watching || p;
}
