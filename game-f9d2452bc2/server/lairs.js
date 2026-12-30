/**
 * Music for what is going on, over the music of the place (asked for by the user): a boss first, then being hunted, then the live event you are at.
 *
 * Boss music. Round every boss there is ground further out than their guards go. On it you hear their own music, over the
 * music of the place. A boss who did not come, or is dead, has none, so silence tells you something too. Only the player it is about is told, and
 * only while they are there: a page that knew the rest could be read for where the boss is.
 */
import { S2C } from '../shared/net/protocol.js';
import { LAIR } from '../shared/tuning.js';

const outside = (q, p) => Math.hypot(Math.max(q.x0 - p.x, 0, p.x - q.x1 - 1), Math.max(q.y0 - p.y, 0, p.y - q.y1 - 1));
/** Metres from the edge of where this boss lives. One in the woods, or at a post, has no walls round them. */
const off = (b, p) => (b.home?.area ? outside(b.home.area, p) : Math.max(0, Math.min(...[b.home, b.actor].filter(Boolean).map((q) => Math.hypot(q.x - p.x, q.y - p.y))) - LAIR.CAMP));
/** Two who work together have one piece between them. */
export const themeOf = (bossId) => (bossId === 'reed' || bossId === 'flint' ? 'vales' : bossId);

/** The hunt goes with you wherever you are. An ambush has its marked area, and anything else a place you have to be near. */
function eventFor(raid, p) {
  const e = raid.incident, a = p.actor, box = raid.timed;
  if (!e) return box?.called && !box.done && box.z === a.z && Math.hypot(box.x - a.x, box.y - a.y) < LAIR.EVENT + (p.lair === 'event' ? LAIR.OUT - LAIR.IN : 0) ? 'event' : null;
  if (e.kind === 'hunted') return e.side === p.side ? 'hunted' : null;
  if (!e.point || (e.point.z || 0) !== a.z && e.kind !== 'ambush') return null;
  const id = e.kind === 'ambush' ? 'ambush' : 'event', at = e.area || e.point;
  return Math.hypot(at.x - a.x, at.y - a.y) < (e.area?.r || LAIR.EVENT) + (p.lair === id ? LAIR.OUT - LAIR.IN : 0) + (e.area ? 6 : 0) ? id : null;
}

/** 1 with a hunter on top of you, 0 a long way off. In steps, so that it is not another message every half second. Another floor counts for ten metres. */
function closeness(raid, p) {
  const [near, far] = LAIR.HUNT, d = Math.min(Infinity, ...(raid.incident?.hunters || []).filter((b) => b.actor.alive).map((b) => Math.hypot(b.actor.x - p.actor.x, b.actor.y - p.actor.y) + 10 * Math.abs((b.actor.z || 0) - (p.actor.z || 0))));
  return Math.round(Math.max(0, Math.min(1, (far - d) / (far - near))) * LAIR.STEPS) / LAIR.STEPS;
}

export function stepLairs(raid) {
  const bosses = raid.bots.filter((b) => b.kind === 'boss' && b.actor.alive && !b.gone);
  for (const p of raid.players.values()) {
    if (p.over) continue; let now = null, near = Infinity;
    if (p.actor.alive) for (const b of bosses) { const d = off(b, p.actor), id = themeOf(b.actor.bossId); if (d < (p.lair === id ? LAIR.OUT : LAIR.IN) && d < near) { near = d; now = id; } }
    if (!now && p.actor.alive) now = eventFor(raid, p);
    const close = now === 'hunted' ? closeness(raid, p) : undefined;
    if (now !== (p.lair ?? null) || close !== p.lairClose) { p.lair = now; p.lairClose = close; p.conn.send({ t: S2C.NOTE, soft: true, lair: now, close }); }
  }
}
