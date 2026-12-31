/**
 * Where the people in it walked and fought, for the raid log (server/record.js): players, and whoever works for them. Never anybody
 * else, and nobody is told any of it before a raid is over for them.
 */
import { SIM, TRAIL } from '../shared/tuning.js';
import { addTo, newTrail } from '../shared/data/trail.js';

const near = (a, b) => a[3] === (b.z || 0) && Math.hypot(a[1] - b.x, a[2] - b.y) < TRAIL.APART;
const time = (raid) => Math.round(raid.world.tick * SIM.DT);
/** b: did them harm or was done some, k: put somebody down there, d: fell there. */
function spot(raid, w, kind, at) {
  const t = time(raid), was = w.spots.findLast((s) => s[0] === kind && near(s, at));
  if (kind === 'b' && was && t - was[4] < TRAIL.LULL) { was[4] = t; return; }
  if (w.spots.length < TRAIL.SPOTS) w.spots.push([kind, Math.floor(at.x), Math.floor(at.y), at.z || 0, t]);
}

export function stepWalks(raid) {
  if (raid.world.tick % (TRAIL.EVERY * SIM.HZ)) return;
  const all = raid.walks ||= new Map(), step = (d) => {
    const a = d.actor; if (!a.alive || d.over) return;
    let w = all.get(a.id); if (!w) all.set(a.id, w = { who: d, from: time(raid), trail: newTrail(), spots: [], dealt: 0, taken: 0, kills: 0 });
    if (w.trail.text.length < TRAIL.LONGEST) addTo(w.trail, a);
  };
  for (const p of raid.players.values()) step(p);
  for (const b of raid.bots) if (b.employer) step(b);
}
export function walkHit(raid, target, shooter, damage) {
  if (!raid.walks || !(damage > 0) || !shooter || shooter === target) return;
  const a = raid.walks.get(target.id), b = raid.walks.get(shooter.id);
  if (a) { a.taken += damage; spot(raid, a, 'b', target); } if (b) { b.dealt += damage; spot(raid, b, 'b', shooter); }
}
export function walkFell(raid, actor, byId) {
  const a = raid.walks?.get(actor.id), b = byId && byId !== actor.id && raid.walks?.get(byId);
  if (a) spot(raid, a, 'd', actor); if (b) { b.kills++; spot(raid, b, 'k', actor); }
}

const line = (w) => ({ way: w?.trail.text || '', spots: w ? w.spots.map(([k, x, y, z, t]) => [k, x, y, z, Math.max(0, t - w.from)]) : [] });
/** Your own part of it. */
export const walkOf = (raid, p) => line(raid?.walks?.get(p.actor.id));
/** Everybody who went in with them, as far as it has gone. Somebody still out there has `how: 'in raid'`, and is put right when they are done. */
export function matesOf(raid, p) {
  const out = []; for (const w of raid?.walks?.values() || []) {
    const q = w.who, a = q.actor; if (q === p) continue;
    if (q.conn !== undefined && q.stats) {
      if (!p.squad || q.squad !== p.squad) continue; const s = q.stats, e = q.result;
      out.push({ name: a.name, hired: false, how: q.over ? q.outcome : 'in raid', level: a.level || 1, seconds: e?.seconds ?? time(raid) - w.from, gun: a.weapon?.id || null, kills: s.kills.length, shots: s.shots, hits: q.fight.hits, dealt: Math.round(s.damage), taken: Math.round(s.taken), downs: q.falls || 0, lifts: s.lifts || 0, opened: s.opened, found: Math.round(e?.found ?? s.looted), metres: Math.round(s.metres), ...line(w) });
    } else if (q.employer && q.squad === p.side) {
      const home = p.hires?.find((h) => h.name === q.name)?.home;
      out.push({ name: q.name || a.name, hired: true, how: !a.alive || home === false ? 'killed' : home ? 'extracted' : 'in raid', level: a.level || 1, seconds: time(raid) - w.from, gun: a.weapon?.id || null, kills: w.kills, dealt: Math.round(w.dealt), taken: Math.round(w.taken), downs: q.falls || 0, ...line(w) });
    }
  }
  return out.slice(0, TRAIL.PEOPLE);
}
