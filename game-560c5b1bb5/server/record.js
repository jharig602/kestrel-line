/**
 * A line about every raid, so that difficulty can be argued from what happened to people.
 *
 * Kept beside the profile and not in it: a profile is written on every click, and a damaged log must
 * never cost anybody their kit. Nothing in here says who they are, because it is made to be passed on.
 */

import { RAID, STRAIN, NEEDS, EARS } from '../shared/tuning.js';
import { itemDef } from '../shared/items/registry.js';
import { carriedValue, carriedWeight, everyItem } from '../shared/items/inventory.js';
import { mapDef } from '../shared/world/maps/index.js';
import { levelOf } from '../shared/data/traders.js';
import { readJson, writeJson } from './profiles.js';

const fileOf = (p) => `raids/${p.id}.json`;
/** Every raid there has ever been, oldest first. Two copies, like a save, so one bad file is not all of them. */
export function raidsOf(p) {
  const l = [readJson(fileOf(p)), readJson(`${fileOf(p)}.last`)].find(Array.isArray) || [];
  return l.filter((r) => r && r.map && Array.isArray(r.kills));
}
function keep(p, list) { writeJson(fileOf(p), list); writeJson(`${fileOf(p)}.last`, list); }

// --- time -----------------------------------------------------------------------------------

/** The page says it is being used about every fifteen seconds. Longer gaps than this were not playing. */
const LONGEST = 20;
const heard = new Map(), clockFile = (p) => `clock/${p.id}.json`;
/** played: seconds with the game open. cut: seconds in raids that never finished. now: in the one going on. */
const clockOf = (p) => ({ played: 0, cut: 0, now: 0, ...(readJson(clockFile(p)) || {}) });
/** Endurance is trained by the second, so it already knows about raids from before there was a log. */
const inRaid = (p, c) => (p.skills.endurance || 0) + c.cut + c.now;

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
  const e = inv.equip, gun = e.primary || e.secondary;
  return {
    gun: gun?.id || null, ammo: gun?.ammoId || null, body: e.body?.id || null, helmet: e.helmet?.id || null,
    worth: Math.round(carriedValue(inv, true)), kg: Math.round(carriedWeight(inv) * 10) / 10,
    meds: [...everyItem({ inv })].filter((i) => itemDef(i.id).type === 'med').length,
  };
};

/** On the way in. Written straight away, so a raid somebody closed the page on still shows up. */
export function began(p, player, m) {
  player.recordAt = Date.now();
  // The last one was cut off, and the time in it still counts.
  const c = clockOf(p); if (c.now) writeJson(clockFile(p), { ...c, cut: c.cut + c.now, now: 0 });
  keep(p, [...raidsOf(p), {
    at: player.recordAt, map: m.map, role: player.role, how: 'unfinished', rules: RULES, build: BUILD, mercy: RAID.MERCY[mapDef(m.map).danger],
    touch: !!m.touch, level: levelOf(p.xp), took: gear(player.inv), kills: [],
  }]);
}

/** On the way out, whichever way that was. */
export function ended(p, player, r) {
  const c = clockOf(p); if (c.now) writeJson(clockFile(p), { ...c, now: 0 });
  const list = raidsOf(p), row = list.find((x) => x.at === player.recordAt);
  if (!row) return;
  const s = r.stats, d = r.detail, f = player.fight, one = (x) => Math.round(x * 10) / 10;
  Object.assign(row, {
    how: r.how, seconds: Math.round(r.seconds), gaveUp: !!d.gaveUp, away: !!d.away, exit: d.via || null,
    by: r.how === 'killed' && (d.by || !d.bled) ? { kind: d.by?.kind || 'unknown', boss: d.by?.boss || null, gun: d.weapon, ammo: d.ammo, part: d.part, metres: d.metres, bled: !!d.bled, cover: !!d.throughCover, seen: !!f.seen } : null,
    kills: s.kills.map((k) => ({ kind: k.kind, t: Math.round(k.t), m: Math.round(k.metres), gun: k.weapon })),
    steps: Math.round(s.steps), metres: Math.round(s.metres), shots: s.shots, hits: f.hits, dealt: Math.round(s.damage),
    // Everything they lost, bleeding included; then only what was shot off them, and how many times.
    taken: Math.round(s.taken), shot: Math.round(f.hurt), struck: f.taken, unseen: f.unseen, off: f.off, firstHurt: f.first === null ? null : Math.round(f.first),
    foes: f.foes, hunted: f.most, healed: Math.round(s.healed), meds: s.meds || 0,
    // Hands and stomach: things dropped, things eaten, and how they were doing at the end.
    fumbles: s.fumbles || 0, ate: s.ate || 0, food: Math.round(player.actor.food), water: Math.round(player.actor.water),
    opened: s.opened, zones: s.zones.length, found: s.looted, loot: s.loot.slice(0, 15).map((l) => [l.id, l.n]), xp: s.xp, others: Math.max(0, f.others - 1), health: one(f.health),
  });
  keep(p, list);
}

/** What the export button hands over. No name and no login: only how it has been going. */
export const report = (p) => ({ game: 'kestrel-line', made: new Date().toISOString(), rules: RULES, build: BUILD, level: levelOf(p.xp), time: times(p), totals: p.stats, skills: p.skills, raids: raidsOf(p) });
