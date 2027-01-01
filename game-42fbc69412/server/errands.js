/**
 * The steps of a job that are done out there and are not a box, a body or a switch: shared/data/fieldwork.js. A player has
 * `tasks` for this map from the moment they join (quests.fieldTasks), and each is reported once through raid.onProgress.
 */
import { SIM, FIELD, ACTION, STAY } from '../shared/tuning.js';
import { lasts } from './incidents.js';
import { jobDid, maybeLead } from './stay.js';
import { itemDef, valueOf } from '../shared/items/registry.js';
import { carriedGrids, countCarried, takeItem } from '../shared/items/inventory.js';
import { zonesAt } from '../shared/world/floors.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { S2C } from '../shared/net/protocol.js';
import { zoneAt } from '../shared/world/floors.js';
import { respondToCache } from './ai/brain.js';

const tell = (p, text) => p.conn.send({ t: S2C.NOTE, text, soft: true });
const open = (p, what) => (p.tasks || []).filter((t) => t.do === what && !t.done);
function report(raid, p, t, n = t.n) { t.done = n >= t.n - (t.have || 0); if (!t.done) t.have = (t.have || 0) + n; raid.onProgress(p, t.do, { map: raid.mapId, goal: [t.q, t.i], n }); }

/** Does this thing answer to what the step asks for? */
export const fits = (t, id) => { const d = itemDef(id); return t.item ? id === t.item : t.tag === 'food' ? d.eat?.food > 0 : t.tag === 'drink' ? d.eat?.water > 0 : t.tag === 'gun' && d.type === 'weapon'; };
export const wantedName = (t) => (t.item ? itemDef(t.item).name : t.tag === 'food' ? 'something to eat' : t.tag === 'drink' ? 'something to drink' : 'a spare gun');
/** What of it they have in their pockets and bags, the cheapest first. Never the gun in their hands or on their back. */
function spare(p, t) {
  return carriedGrids(p.inv).flatMap((g) => g.items.map((e) => e.item)).filter((it) => fits(t, it.id) && !it.pack?.items.length).sort((a, b) => valueOf(a) - valueOf(b));
}
const enough = (p, t) => spare(p, t).reduce((n, it) => n + (it.n || 1), 0) >= t.n;

/** The thing they have been asked to leave in this box, if any. */
export const dropHere = (p, c) => (c.drop ? open(p, 'plant').find((t) => t.site === c.drop) : null);
/** What to begin when they put their hands in it: an action, or null with a word about what is missing. */
export function startDrop(p, c) {
  const t = dropHere(p, c); if (!t) return null;
  if (!enough(p, t)) { tell(p, `This is the place. You need ${t.n > 1 ? t.n + ' × ' : ''}${wantedName(t)} in your bag`); return null; }
  return { kind: 'plant', motion: 'search', id: c.id, time: FIELD.PLANT, label: 'Hiding ' + wantedName(t), blows: p.blows };
}
export function finishDrop(raid, p, c) {
  const t = c && dropHere(p, c); if (!t || !enough(p, t)) return false;
  let left = t.n;
  for (const it of spare(p, t)) { if (left <= 0) break; const n = it.n || 1; if (n > left) { it.n -= left; left = 0; } else { takeItem({ inv: p.inv }, it.uid); left -= n; } }
  report(raid, p, t); if (t.trap) spring(raid, p, t); return true;
}

/** A locked compartment only opens for whoever has the key on them. */
export const barred = (p, lock) => !!lock && !countCarried(p.inv, lock);

/** Something was eaten, drunk or thrown. It counts if they are standing where it was asked for, or if what they threw comes down there. */
export function didHere(raid, p, what, id, lands = null) {
  const at = [...zonesAt(raid.map, p.actor), ...(lands ? zonesAt(raid.map, lands) : [])];
  for (const t of open(p, what)) if (at.includes(t.zone) && fits(t, id)) report(raid, p, t);
}

/** They took part in something that happened out there. Once for each kind in a raid, for the job, the day's missions and the week's. */
export function tookPart(raid, p, kind) {
  p.stats.fieldEvent = true;
  const seen = p.stats.events ||= []; if (seen.includes(kind)) return;
  seen.push(kind); raid.onProgress(p, 'event', { map: raid.mapId, event: kind });
  jobDid(raid, p, 'event'); if (kind !== 'strongbox') maybeLead(raid, p, STAY.LEAD.EVENT, 'Among the paperwork');
}
/** Somebody wants one of these events. If none is on the way, the next one that nobody has asked for will be one, but not the very first. */
export function promise(raid, kinds) {
  const can = kinds.filter((k) => raid.mapId !== 'tunnels' || k !== 'drop'), last = raid.queue?.find((e, i) => i > 0 && !e.promised && !e.warned) || raid.queue?.at(-1);
  if (!can.length || !last || [...raid.queue, raid.incident].some((e) => e && can.includes(e.kind))) return;
  last.kind = can[last.seed % can.length]; last.until = last.at + lasts(last.kind); last.promised = true;
}

/** Whoever is out there hears of it at the door: nobody upstairs or underground is passing by. */
const word = (raid, a, wait) => respondToCache(raid, { x: a.x, y: a.y, z: a.z }, wait, true) || (a.z ? respondToCache(raid, { x: a.x, y: a.y, z: 0 }, wait, true) : 0);
/** Somebody talked. Whoever is nearest comes and waits outside. Nobody new: they were out there already. */
function spring(raid, p, t) { t.sprung = true; t.tell = raid.world.tick; tell(p, 'That was too easy. Somebody knows you are here'); }
/** One of them in particular, as far from here as there is. */
function pickMark(raid, p, t) {
  const far = (b) => Math.hypot(b.actor.x - p.actor.x, b.actor.y - p.actor.y);
  return raid.bots.filter((b) => b.actor.alive && !b.employer && !b.leaving && b.kind === t.who && !(t.had || []).includes(b.actor.id)).sort((a, b) => far(b) - far(a))[0];
}
/** Somebody has died at their hands. */
export function felled(raid, p, a) {
  if (a.chief) maybeLead(raid, p, a.kind === 'boss' ? STAY.LEAD.BOSS : STAY.LEAD.CHIEF, 'In their notebook');
  for (const t of open(p, 'hunt')) if (t.mark === a.id) { (t.had ||= []).push(a.id); t.mark = null; t.next = 0; report(raid, p, t, 1); tell(p, t.done ? 'That was the one' : 'That was one of them'); }
  for (const t of open(p, 'ambush')) {
    if (!t.called || (t.who && t.who !== a.kind) || a.z !== p.actor.z) continue;
    const z = raid.map.zones.find((q) => q.id === t.zone), x = Math.max(z.x0 - p.actor.x, 0, p.actor.x - z.x1 - 1), y = Math.max(z.y0 - p.actor.y, 0, p.actor.y - z.y1 - 1);
    if (Math.hypot(x, y) <= FIELD.NEAR) report(raid, p, t, 1);
  }
}

/** Twice a second: staying put, and keeping an eye on somebody. */
export function stepField(raid, p) {
  if (!p.tasks?.length || !p.actor.alive || p.down) return;
  const a = p.actor, step = 15 * SIM.DT, at = zonesAt(raid.map, a);
  for (const t of open(p, 'hold')) {
    if (!at.includes(t.zone)) { if (t.t) tell(p, 'You left too soon. It starts again'); t.t = 0; continue; }
    if (!t.t) tell(p, `Stay here for ${t.secs} seconds`);
    t.t = (t.t || 0) + step; const left = Math.round(t.secs - t.t);
    if (left <= 0) report(raid, p, t); else if (left % 15 === 0 && Math.abs(t.secs - t.t - left) < 0.01) tell(p, `${left} seconds more`);
  }
  for (const t of p.tasks) {
    if (t.do === 'give' && t.trap && !t.sprung && countCarried(p.inv, t.item)) spring(raid, p, t);
    // Nobody may be free just now. It is tried again for a minute.
    if (t.tell != null && raid.world.tick % 150 === 0) { if (word(raid, a, true) || raid.world.tick - t.tell > 60 * SIM.HZ) t.tell = null; }
  }
  for (const t of open(p, 'ambush')) {
    if (!at.includes(t.zone)) { t.t = 0; continue; }
    t.t = (t.t || 0) + step; if (t.t === step && !t.called) tell(p, 'Get out of sight. The call goes out in a moment');
    if (t.t < FIELD.CALL || raid.world.tick < (t.again || 0)) continue;
    const came = word(raid, a, false); t.again = raid.world.tick + FIELD.AGAIN * SIM.HZ;
    if (came) { t.called = true; tell(p, 'Somebody answered. They are coming to look'); } else tell(p, 'Nobody answered. Stay where you are and try again');
  }
  for (const t of open(p, 'hunt')) {
    const b = raid.bots.find((q) => q.actor.id === t.mark);
    if (!b?.actor.alive || b.leaving) { if (t.mark != null) { (t.had ||= []).push(t.mark); t.next = 0; } t.mark = pickMark(raid, p, t)?.actor.id ?? null; }
    if (t.mark == null || raid.world.tick < (t.next || 0)) continue;
    const m = raid.bots.find((q) => q.actor.id === t.mark).actor, z = zoneAt(raid.map, m.x, m.y, m.z), d = Math.hypot(m.x - a.x, m.y - a.y), way = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][(Math.round(Math.atan2(m.y - a.y, m.x - a.x) / (Math.PI / 4)) + 8) % 8];
    t.next = raid.world.tick + FIELD.HEARD * SIM.HZ;
    tell(p, `Radio: your mark was last heard ${z ? `near ${z.name}` : 'in the open'}, about ${Math.max(10, Math.round(d / 10) * 10)} m ${way}`);
  }
  for (const t of open(p, 'spy')) {
    if (p.stats.shots > (t.shots ?? p.stats.shots)) t.seen = new Map(); t.shots = p.stats.shots;
    t.seen ||= new Map(); t.known ||= new Set();
    for (const b of raid.bots) {
      const o = b.actor; if (!o.alive || b.employer || b.kind !== t.who || t.known.has(o.id)) continue;
      const near = o.z === a.z && Math.hypot(o.x - a.x, o.y - a.y) < FIELD.SPY, sees = near && visibilityOf(raid.map, a, o) === SEEN.SEEN;
      if (!sees) { t.seen.delete(o.id); continue; }
      const s = (t.seen.get(o.id) || 0) + step; t.seen.set(o.id, s);
      if (s >= t.secs) { t.known.add(o.id); report(raid, p, t, 1); if (t.done) break; }
    }
  }
}
export const inReach = ACTION.REACH + 0.3;
