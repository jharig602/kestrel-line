/**
 * How somebody came to die, for the page they see afterwards (asked for by the user): who hit them, from where, with what, what the
 * armour stopped, what they gave back, and who was left standing. Told once, to the one it happened to and only when it is over for them,
 * because it says where people were. It goes with the result and is never saved.
 *
 * NOTHING THEY COULD PASS ON. While one of their squad is still out there it leaves out what they could not have known: where somebody
 * they never saw was standing, and how many of that team are left. The user: helpful, but not "on the side of cheating".
 */
import { SIM, STORY, RAID } from '../shared/tuning.js';
import { partyOf, able } from './mates.js';
import { TEAM } from '../shared/sim/actor.js';
import { SEEN } from '../shared/sim/vision.js';
import { itemDef } from '../shared/items/registry.js';
import { everyItem } from '../shared/items/inventory.js';

const clock = (raid, p) => (raid.world.tick - p.startTick) * SIM.DT;
const round = (n, by = 10) => Math.round(n * by) / by;

// Public role on this run. Guards and bosses also use the scavenger team.
export function raidRole(a) {
  if (a.kind === 'player' && a.team === TEAM.SCAVENGER) return 'scav';
  if (a.kind === 'contractor' || a.kind === 'player') return a.hawk ? 'hawk' : 'contractor';
  return a.kind;
}

/** What was on their own screen, a few times a second: who they saw, and the last half minute of it to play back. Nothing goes in that they were not shown. */
export function noticed(raid, p, perception, looksOf) {
  const f = p.fight, a = p.actor, tick = raid.world.tick; if (tick - (f.reelAt ?? -99) < STORY.REEL_EVERY) return;
  f.reelAt = tick; const others = [];
  for (const [id, level] of perception) {
    const o = id !== a.id && raid.world.actors.get(id); if (!o || !o.alive) continue;
    others.push([id, round(o.x), round(o.y), o.z || 0, level]);
    if (level === SEEN.SEEN) f.met.set(id, { squad: raid.squads.get(id) || null, kind: o.kind, boss: o.bossId || null, gun: o.weapon?.id || null, looks: looksOf(o) });
  }
  const parts = Object.values(a.health.parts), whole = parts.reduce((n, q) => n + q.max, 0);
  f.reel.push([round(clock(raid, p)), round(a.x), round(a.y), a.z || 0, round(a.aim, 100), Math.round(100 * parts.reduce((n, q) => n + q.hp, 0) / whole), others]);
  if (f.reel.length > STORY.REEL) f.reel.shift();
}
/** How far apart, in degrees, the two directions were that they were hit from in the last few seconds. */
function apart(hits, end) {
  const dirs = hits.filter((e) => end - e.t < STORY.FLANK && e.m > 1).map((e) => e.dir); let most = 0;
  for (const a of dirs) for (const b of dirs) most = Math.max(most, Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))));
  return Math.round(most * 180 / Math.PI);
}

/** A round, or a piece of a grenade, that reached them. `seen` is whether they had that person in view. */
export function struck(raid, p, shooter, shot, rec, seen) {
  const f = p.fight, a = p.actor; f.from[shooter.kind] = (f.from[shooter.kind] || 0) + rec.damage;
  f.log.push({ t: clock(raid, p), id: shooter.id, part: rec.part, dmg: rec.damage, stop: !!(rec.blocked || rec.deflected), bleed: !!rec.bleed, plate: rec.armourId || null, gun: shot.weaponId || null, ammo: shot.ammoId || null,
    seen, cover: !!shot.throughCover, x: shooter.x, y: shooter.y, z: shooter.z || 0, m: Math.hypot(shooter.x - a.x, shooter.y - a.y), dir: Math.atan2(shooter.y - a.y, shooter.x - a.x),
    who: { name: shooter.name, kind: shooter.kind, ...(shooter.kind==='player'?{raidSide:raidRole(shooter)}:{}), boss: shooter.bossId || null, level: shooter.level || null, ...(shooter.hawk ? { hawk: true } : {}), squad: raid.squads.get(shooter.id) || null } });
  if (f.log.length > STORY.KEEP) f.log.shift();
}
/** What they did to somebody. */
export function gave(p, target, rec) { const g = p.fight.gave.get(target.id) || { n: 0, dmg: 0 }; g.n++; g.dmg += rec.damage; p.fight.gave.set(target.id, g); }
/** Down, or up again. */
export function turned(raid, p, what) { if (p.fight?.log) p.fight.log.push({ t: clock(raid, p), what }); }

/** What was still in their hands and bag. Asked for while it is all still on them. */
export function leftover(p) {
  const w = p.actor.weapon, med = {}; for (const it of everyItem({ inv: p.inv })) if (itemDef(it.id).type === 'med') med[it.id] = (med[it.id] || 0) + (it.n || 1);
  return { gun: w?.id || null, mag: w ? w.mag || 0 : null, loading: w?.reloading > 0, meds: Object.entries(med).slice(0, 4) };
}
/** The whole of it, or null if nobody else had a hand in it. `looksOf` draws whoever it was. */
export function account(raid, p, killerId, looksOf, left = null) {
  const f = p.fight, end = clock(raid, p), hits = f.log.filter((e) => e.id);
  const late = hits.filter((e) => end - e.t < STORY.WINDOW || e.id === killerId);
  if (!late.length) return null;
  const foes = new Map();
  for (const e of late) {
    let q = foes.get(e.id);
    if (!q) foes.set(e.id, q = { ...e.who, id: e.id, hits: 0, dmg: 0, stopped: 0, unseen: 0 });
    q.hits++; q.dmg += e.dmg; if (e.stop) q.stopped++; if (!e.seen) q.unseen++;
    Object.assign(q, { x: round(e.x), y: round(e.y), z: e.z, m: Math.round(e.m), gun: e.gun, ammo: e.ammo, cover: e.cover });
  }
  const mine = p.side, list = [...foes.values()].sort((a, b) => (b.id === killerId) - (a.id === killerId) || b.dmg - a.dmg);
  const order = new Map(list.map((q, i) => [q.id, i])), killer = list[0].id === killerId ? list[0] : null, body = killer && raid.world.actors.get(killerId);
  const crew = partyOf(raid, p).filter(able), friends = crew.filter((q) => !q.employer).length, open = !friends;
  // Only the ones they had seen with their own eyes: "at least so many". Dead only if they had seen that too.
  const team = killer?.squad && killer.squad !== mine ? [...f.met].filter(([id, q]) => id !== killerId && q.squad === killer.squad) : [], ours = new Set(partyOf(raid, p).map((q) => q.actor.id));
  // A name is what you read off somebody: the tag on a body they had searched. Whoever killed them is named on the page anyway.
  const dead = (id) => f.got.has(id) || p.knownGround.has('c' + id), read = (id) => (raid.ground.get('c' + id)?.known?.get(p.actor.id) || 0) > RAID.FRISK.findIndex(([area]) => area === 'pockets');
  const code = (id) => (ours.has(id) ? -1 : order.has(id) && order.get(id) < STORY.FOES ? order.get(id) : -2);
  return {
    seconds: round(end), at: { x: round(p.actor.x), y: round(p.actor.y), z: p.actor.z || 0 },
    foes: list.slice(0, STORY.FOES).map(({ id, squad, ...q }) => ({ ...q, ...(id === killerId || squad === mine || read(id) ? {} : { name: null, level: null }), down: dead(id), ...(open || q.unseen < q.hits ? {} : { x: null, y: null, m: null }), dmg: Math.round(q.dmg), mate: squad === mine, gave: f.gave.has(id) ? { n: f.gave.get(id).n, dmg: Math.round(f.gave.get(id).dmg) } : null })),
    more: Math.max(0, list.length - STORY.FOES),
    events: f.log.filter((e) => end - e.t < STORY.WINDOW || e.id === killerId).slice(-STORY.EVENTS).map((e) => (e.what ? { t: round(e.t), what: e.what }
      : { t: round(e.t), who: order.get(e.id), part: e.part, dmg: Math.round(e.dmg), stop: e.stop, seen: e.seen, bleed: e.bleed, plate: e.plate })),
    looks: body ? looksOf(body) : null, stands: open ? !!body?.alive && !body.health?.down : null,
    theirs: killer && killer.squad !== mine ? team.slice(0, 5).map(([id, q]) => ({ kind: q.kind, boss: q.boss, gun: q.gun, looks: q.looks, who: order.get(id) ?? null, dead: dead(id), got: f.got.has(id), name: dead(id) && read(id) ? raid.names.get(id)?.name || null : null })) : null,
    apart: apart(hits, end), reel: f.reel.map(([t, x, y, z, aim, hp, others]) => [t, x, y, z, aim, hp, others.map(([id, ox, oy, oz, level]) => [code(id), ox, oy, oz, level === SEEN.SEEN ? 1 : 0])]),
    yours: friends, party: p.party || 1, left,
    bled: Math.max(0, Math.round(p.stats.taken - f.hurt)), shot: Math.round(f.hurt),
  };
}
