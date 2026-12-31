/**
 * Reading a raid log: the numbers that say whether the game is too hard, and why.
 *
 * The server writes one entry per raid (server/record.js). This turns a pile of them into a few
 * lines, the same way for whoever is tuning it. The Stats page uses the same sums; see also tools/raids.mjs.
 */

import { mapDef, mapIds } from '../world/maps/index.js';

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const pc = (n, of) => (of ? `${Math.round(100 * n / of)}%` : '-');
const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tally = (list) => { const n = {}; for (const k of list) n[k] = (n[k] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]); };

/** Raids that mean something for difficulty: ones that ended, and not by sitting down in the snow. */
export const counted = (raids) => raids.filter((r) => ['extracted', 'killed', 'missing'].includes(r.how) && !r.gaveUp && !r.away);

/** Which side somebody went in on. A log line has always said, so this works on raids from any version. */
export const SIDES = { contractor: 'Viper', scav: 'Roughneck' };
export const sideOf = (r) => (r.role === 'scav' ? 'scav' : 'contractor');

/** The log as it leaves the game. Your friends did not ask to be in it by name, so they are numbers, the same one all the way through. */
export function passOn(report) {
  const had = { true: new Map(), false: new Map() }, called = (m) => { const l = had[!!m.hired]; if (!l.has(m.name)) l.set(m.name, `${m.hired ? 'Hired' : 'Teammate'} ${l.size + 1}`); return l.get(m.name); };
  return { ...report, raids: report.raids.map((r) => (r.mates ? { ...r, mates: r.mates.map((m) => ({ ...m, name: called(m) })) } : r)) };
}

/** How many went in together. Before it was written down there were only squads, so everybody else in the raid was in yours. */
export const partyOf = (r) => r.party || 1 + (r.others || 0);

/** One line of a table for some raids, as plain numbers. */
export function sums(raids) {
  const list = counted(raids), died = list.filter((r) => r.how === 'killed'), shots = mean(list.map((r) => r.shots)) * list.length;
  return {
    raids: list.length, out: list.filter((r) => r.how === 'extracted').length,
    died: died.length, missing: list.filter((r) => r.how === 'missing').length,
    seconds: mean(list.map((r) => r.seconds)), kills: mean(list.map((r) => r.kills.length)),
    accuracy: shots ? mean(list.map((r) => r.hits)) * list.length / shots : 0,
    hunted: mean(list.map((r) => r.hunted)), unseen: died.filter((r) => r.by && !r.by.seen).length,
    metres: mean(died.filter((r) => r.by).map((r) => r.by.metres)), best: Math.max(0, ...list.map((r) => r.found || 0)), total: list.reduce((n, r) => n + (r.seconds || 0), 0), found: mean(list.map((r) => r.found || 0)),
    steps: mean(list.map((r) => r.steps || 0)), dealt: mean(list.map((r) => r.dealt || 0)), taken: mean(list.map((r) => r.taken || 0)),
    downs: mean(list.map((r) => r.downs || 0)), lifts: mean(list.map((r) => r.lifts || 0)), mates: died.filter((r) => r.by?.mate).length,
  };
}

/** What took the time, in words. The keys are client/pace.js's. */
export const WHY = { draw: 'drawing', news: 'news from the raid', hands: 'your own moves', screen: 'the readouts', sound: 'sound', things: 'things on the ground', wait: 'waiting for the graphics chip or the browser' };

/** How smoothly some raids ran, together. Null if none of them were measured. */
export function running(raids) {
  const list = raids.filter((r) => r.ran?.fps && r.seconds);
  if (!list.length) return null;
  const by = {}, secs = list.reduce((n, r) => n + r.seconds, 0), every = (f) => list.reduce((n, r) => n + f(r) * r.seconds, 0) / secs;
  for (const r of list) for (const [k, n] of Object.entries(r.ran.by || {})) by[k] = (by[k] || 0) + n;
  return {
    raids: list.length, fps: every((r) => r.ran.fps), low: every((r) => r.ran.low), slow: every((r) => r.ran.slow), skips: list.reduce((n, r) => n + r.ran.skips, 0) * 60 / secs, worst: Math.max(...list.map((r) => r.ran.worst)),
    late: list.reduce((n, r) => n + r.ran.late, 0) * 60 / secs, sharp: Math.min(...list.map((r) => r.ran.sharp)), by: Object.entries(by).sort((a, b) => b[1] - a[1]), tick: Math.max(0, ...list.map((r) => r.tick?.[1] || 0)),
  };
}

/** The whole log as short lines somebody can read, or paste into a message. */
export function readLog(raids) {
  const list = counted(raids), lines = [], unfinished = raids.length - list.length;
  if (!list.length) return ['No finished raids yet.'];
  const row = (name, some) => {
    const s = sums(some);
    lines.push(`${name}: ${s.raids} raid${s.raids === 1 ? '' : 's'}, got out ${pc(s.out, s.raids)}, ${s.kills.toFixed(1)} kills a raid`);
  };
  const all = sums(list), whole = (n) => Math.round(n).toLocaleString('en-US');
  row('All', list);
  for (const [side, name] of Object.entries(SIDES)) { const some = list.filter((r) => sideOf(r) === side); if (some.length && some.length < list.length) row(`${name} raids`, some); }
  const crowd = list.filter((r) => partyOf(r) > 1);
  if (crowd.length) {
    if (crowd.length < list.length) row('Alone', list.filter((r) => partyOf(r) === 1));
    for (const n of [...new Set(crowd.map(partyOf))].sort((a, b) => a - b)) row(`In a squad of ${n}`, crowd.filter((r) => partyOf(r) === n));
    const c = sums(crowd); lines.push(`In squads: down ${c.downs.toFixed(1)} times a raid, got somebody up ${c.lifts.toFixed(1)} times, ${c.mates} killed by a friend`);
  }
  lines.push(`An average raid: ${time(all.seconds)} long, ${whole(all.steps)} steps, ${whole(all.dealt)} damage dealt, ${whole(all.taken)} taken, ${pc(all.accuracy, 1)} of shots hit, ${whole(all.found)} mk of loot, at most ${all.hunted.toFixed(1)} people after you at once`);
  const by = (key) => tally(list.map(key)).map(([k]) => [k, list.filter((r) => key(r) === k)]);
  for (const key of [(r) => `${mapIds().includes(r.map) ? mapDef(r.map).name : r.map}${r.role === 'scav' ? ' as a Roughneck' : ''}`, (r) => (r.touch ? 'Touch' : 'Mouse and keyboard')]) for (const [k, some] of by(key)) row(k, some);
  // Only worth saying once the rules have changed under them.
  const rules = by((r) => r.rules); if (rules.length > 1) for (const [k, some] of rules) row(`Difficulty ${k}`, some);
  const died = list.filter((r) => r.how === 'killed');
  if (died.length) {
    lines.push(`Killed by: ${tally(died.map((r) => r.by?.kind || 'bleeding')).map(([k, n]) => `${k} ${n}`).join(', ')}`);
    lines.push(`Killed from ${Math.round(all.metres)} m on average, ${all.unseen} of ${died.length} by somebody out of sight, ${died.filter((r) => r.by?.bled).length} by bleeding out`);
    lines.push(`Killed in the first two minutes: ${died.filter((r) => r.seconds < 120).length} of ${died.length}, with ${mean(died.map((r) => r.foes)).toFixed(1)} people hitting them in the last 20 seconds`);
  }
  const ran = running(raids);
  if (ran) {
    lines.push(`How it ran (${ran.raids} raid${ran.raids === 1 ? '' : 's'}): ${whole(ran.fps)} pictures a second, ${whole(ran.low)} in the slowest hundredth, slow ${whole(ran.slow)}% of the time, ${ran.skips.toFixed(1)} skips a minute, the worst ${whole(ran.worst)} ms`);
    if (ran.by.length) lines.push(`Skips put down to: ${ran.by.map(([k, n]) => `${WHY[k] || k} ${n}`).join(', ')}`);
    lines.push(`News from the raid late ${ran.late.toFixed(1)} times a minute, its worst step ${whole(ran.tick)} ms, picture softened to ${whole(ran.sharp * 100)}%`);
  }
  if (unfinished) lines.push(`Not counted: ${unfinished} abandoned or cut off`);
  return lines;
}
