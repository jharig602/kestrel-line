/**
 * A line about every raid, so that difficulty can be argued from what happened to people.
 *
 * Kept beside the profile and not in it: a profile is written on every click, and a damaged log must
 * never cost anybody their kit. Nothing in here says who they are, because it is made to be passed on.
 */

import { mercyOn } from '../shared/data/threat.js';
import { RAID, STRAIN, NEEDS, EARS, TRAIL } from '../shared/tuning.js';
import { thinTrail } from '../shared/data/trail.js';
import { walkOf, matesOf } from './walks.js';
import { itemDef } from '../shared/items/registry.js';
import { carriedValue, carriedWeight, everyItem } from '../shared/items/inventory.js';
import { mapDef } from '../shared/world/maps/index.js';
import { levelOf } from '../shared/data/traders.js';
import { levelAs } from '../shared/data/sides.js';
import { readJson, writeJson, hasFile } from './profiles.js';

const fileOf = (p) => `raids/${p.id}.json`;
/** Old raids are put away a page at a time and never written again, or every raid would rewrite all of them, twice, until the browser is full. */
const PAGE = 100, pageOf = (p, n) => `raids/${p.id}.${n}.json`;
const real = (l) => (Array.isArray(l) ? l.filter((r) => r && r.map && Array.isArray(r.kills)) : []);
/** The newest ones. Two copies, like a save, so one bad file is not all of them. */
const recent = (p) => real([readJson(fileOf(p)), readJson(`${fileOf(p)}.last`)].find(Array.isArray));
/** Every raid there has ever been, oldest first. */
export function raidsOf(p) {
  const l = []; for (let n = 0; hasFile(pageOf(p, n)); n++) l.push(...real(readJson(pageOf(p, n))));
  // Cut off between writing a page and shortening the list, the same raid is in both.
  const had = new Set(l.map((r) => r.at)); return [...l, ...recent(p).filter((r) => r.at === undefined || !had.has(r.at))];
}
function keep(p, list) {
  let n = 0; while (hasFile(pageOf(p, n))) n++;
  // The page first, so that whatever happens in between, nothing is in neither.
  for (; list.length >= DETAILED + PAGE; list = list.slice(PAGE)) { const old = list.slice(0, PAGE); old.forEach(thin); writeJson(pageOf(p, n++), old); }
  writeJson(fileOf(p), list); writeJson(`${fileOf(p)}.last`, list);
}
/** The raids that keep every detail of how they ran. Older ones keep the sums, so the log does not outgrow the browser's room. */
const DETAILED = 40, thin = (r) => {
  if (r.ran) { delete r.ran.bad; delete r.ran.line; }
  // Your own way roughly, and what the others did but not where.
  if (r.way && !r.rough) { r.way = thinTrail(r.way, TRAIL.THIN); r.rough = TRAIL.THIN; }
  for (const m of r.mates || []) { delete m.way; delete m.spots; }
};

// --- time -----------------------------------------------------------------------------------

/** The page says it is being used about every fifteen seconds. Longer gaps than this were not playing. */
const LONGEST = 20;
const heard = new Map(), clockFile = (p) => `clock/${p.id}.json`;
/** played: seconds with the game open. cut: seconds in raids that never finished, or went to nobody's endurance. now: in the one going on. */
const clockOf = (p) => ({ played: 0, cut: 0, now: 0, ...(readJson(clockFile(p)) || {}) });
/** Each raid second grants one Endurance XP. Exclude the separate gym awards from the historical clock. */
const inRaid = (p, c) => Math.max(0,(p.skills.endurance || 0) - (p.stats.gymEndurance || 0)) + c.cut + c.now;

export function arrived(p, at = Date.now()) { heard.set(p.id, at); }
/** Still here. `seconds` is how long they have been in the raid they are in, if they are in one. */
export function here(p, seconds = 0, at = Date.now()) {
  const c = clockOf(p), gone = (at - (heard.get(p.id) ?? at)) / 1000;
  heard.set(p.id, at);
  c.played = Math.max(c.played, inRaid(p, { ...c, now: 0 })) + Math.min(LONGEST, Math.max(0, gone));
  c.now = seconds;
  writeJson(clockFile(p), c);
}
function times(p) { const c = clockOf(p), r = inRaid(p, c); return { played: Math.round(Math.max(c.played, r)), inRaid: Math.round(r) }; }

/** Four letters that change whenever the difficulty numbers do, so old raids are not averaged with new. */
export const RULES = (() => {
  let n = 2166136261;
  for (const c of JSON.stringify([RAID, STRAIN, NEEDS, EARS])) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return (n >>> 0).toString(16).padStart(8, '0').slice(0, 4);
})();
/** Which published copy this is. Nothing, when it is not one. */
const BUILD = import.meta.url.match(/game-[0-9a-f]+/)?.[0] || 'source';

const gear = (inv) => {
  const e = inv.equip, gun = e.primary || e.secondary || e.sidearm;
  return {
    gun: gun?.id || null, ammo: gun?.ammoId || null, body: e.body?.id || null, helmet: e.helmet?.id || null,
    worth: Math.round(carriedValue(inv, true)), kg: Math.round(carriedWeight(inv) * 10) / 10,
    meds: [...everyItem({ inv })].filter((i) => itemDef(i.id).type === 'med').length,
  };
};

/** On the way in. Written straight away, so a raid somebody closed the page on still shows up. */
export function began(p, player, m) {
  const last = recent(p).at(-1);
  // Rebuilding a lost transfer resumes its unfinished row, including after a worker restart.
  if (player.journey && last?.how === 'unfinished' && last.journey?.id === player.journey.id &&
      last.journey.leg === player.journey.leg && last.map === m.map) {
    player.recordAt = last.at;
    return;
  }
  player.recordAt = Math.max(Date.now(), (last?.at || 0) + 1);
  // The last one was cut off, and the time in it still counts.
  const c = clockOf(p); if (c.now) writeJson(clockFile(p), { ...c, cut: c.cut + c.now, now: 0 });
  keep(p, [...recent(p), {
    ...(player.journey && { journey: player.journey }),
    at: player.recordAt, map: m.map, role: player.role, how: 'unfinished', rules: RULES, build: BUILD, mercy: mercyOn(mapDef(m.map)),
    touch: !!m.touch, level: levelAs(p, player.role), took: gear(player.inv), kills: [],
  }]);
}

/** What the raid itself cost to run: ms a tick, the worst one, and seconds that were skipped to keep up. */
const tickOf = (c) => (c?.ticks ? [c.ms / c.ticks, c.worst, c.lost].map((x) => Math.round(x * 100) / 100) : null);

/** On the way out, whichever way that was. */
export function ended(p, player, r) {
  const c = clockOf(p), scav = player.role === 'scav';
  // Time in a borrowed coat trains nobody's endurance, so it is kept here instead.
  if (c.now || scav) writeJson(clockFile(p), { ...c, now: 0, cut: c.cut + (scav ? r.seconds : 0) });
  const list = recent(p), row = list.find((x) => x.at === player.recordAt);
  if (!row) return;
  const s = r.stats, d = r.detail, f = player.fight, one = (x) => Math.round(x * 10) / 10;
  Object.assign(row, {
    ...(r.journey && { journey: r.journey }),
    how: r.how, seconds: Math.round(r.seconds), gaveUp: !!d.gaveUp, away: !!d.away, exit: d.via || null,
    by: r.how === 'killed' && (d.by || !d.bled) ? { kind: d.own ? 'self' : d.by?.kind || 'unknown', boss: d.by?.boss || null, ...(d.by?.hawk ? { hawk: true } : {}), ...(d.by?.mate ? { mate: true } : {}), gun: d.weapon, ammo: d.ammo, part: d.part, metres: d.metres, bled: !!d.bled, cover: !!d.throughCover, seen: d.own || !!f.seen } : null,
    kills: s.kills.map((k) => ({ kind: k.kind, ...(k.hawk ? { hawk: true } : {}), t: Math.round(k.t), m: Math.round(k.metres), gun: k.weapon })),
    steps: Math.round(s.steps), metres: Math.round(s.metres), shots: s.shots, hits: f.hits, dealt: Math.round(s.damage),
    // Everything they lost, bleeding included; then only what was shot off them, and how many times.
    taken: Math.round(s.taken), shot: Math.round(f.hurt), struck: f.taken, unseen: f.unseen, off: f.off,
    // Whose rounds they were: how a boss fight went is in here.
    from: Object.fromEntries(Object.entries(f.from || {}).map(([k, n]) => [k, Math.round(n)])), firstHurt: f.first === null ? null : Math.round(f.first),
    foes: f.foes, hunted: f.most, healed: Math.round(s.healed), meds: s.meds || 0,
    // Hands and stomach: things dropped, things eaten, and how they were doing at the end.
    fumbles: s.fumbles || 0, ate: s.ate || 0, food: Math.round(player.actor.food), water: Math.round(player.actor.water),
    opened: s.opened, zones: s.zones.length, found: s.looted, loot: s.loot.slice(0, 15).map((l) => [l.id, l.n]), xp: s.xp, tick: tickOf(player.raidRef?.cost), others: Math.max(0, f.others - 1), health: one(f.health),
    // How many went in together, how often they were on the ground, and how often they got somebody else up.
    party: player.party || 1, downs: player.falls || 0, lifts: s.lifts || 0,
    ...walkOf(player.raidRef, player), mates: matesOf(player.raidRef, player),
  });
  list.slice(0, -DETAILED).forEach(thin);
  keep(p, list);
}
/** Somebody they went in with is done, or got home after them: how it went for that one goes in this one's line too. */
export function together(p, player) {
  const list = recent(p), row = list.find((x) => x.at === player.recordAt); if (!row || row.how === 'unfinished') return false;
  row.mates = matesOf(player.raidRef, player); keep(p, list); return true;
}

const number = (x) => (Number.isFinite(x) ? Math.round(Math.min(1e6, Math.max(0, x)) * 100) / 100 : 0);
const words = (x, n) => String(x ?? '').replace(/[^\w ,.()/-]/g, '').slice(0, n);
const costs = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).slice(0, 10).map(([k, v]) => [words(k, 10), number(v)]));

/** How smoothly their last raid ran, as their page tells it (client/pace.js). It is only written down, never believed. */
export function ran(p, m) {
  const list = recent(p), row = list.at(-1);
  if (!m || typeof m !== 'object' || !row || row.how === 'unfinished' || row.ran) return;
  row.ran = { gpu: words(m.gpu, 80), by: costs(m.by), cost: costs(m.cost), line: (Array.isArray(m.line) ? m.line : []).slice(0, 80).map(number), bad: (Array.isArray(m.bad) ? m.bad : []).filter((b) => b && typeof b === 'object').slice(0, 6)
    .map((b) => ({ t: number(b.t), ms: number(b.ms), why: words(b.why, 10), ours: number(b.ours), people: number(b.people), also: words(b.also, 90) })) };
  for (const k of ['fps', 'low', 'slow', 'skips', 'stopped', 'worst', 'sharp', 'sharpEnd', 'people', 'late', 'latest', 'jumps', 'jump', 'w', 'h', 'cores', 'mb']) row.ran[k] = number(m[k]);
  list.slice(0, -DETAILED).forEach(thin);
  keep(p, list);
}

/** What the export button hands over. No name and no login: only how it has been going. */
export const report = (p) => ({ game: 'kestrel-line', made: new Date().toISOString(), rules: RULES, build: BUILD, level: levelOf(p.xp), scav: { level: levelAs(p, 'scav'), rep: p.scav.rep }, sides: p.sides, time: times(p), totals: p.stats, skills: p.skills, raids: raidsOf(p) });
