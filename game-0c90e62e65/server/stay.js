/**
 * What there is to stay for (asked for by the user: ten minutes in a raid was all there was to do). Three things, and none of them keeps anybody in.
 *
 *   The strongbox   one box in a busy building has a time lock. Everybody hears of it early, and some of those out there come for it when it opens.
 *   Leads           an event, whoever leads a team, a boss or another find sometimes says where something is hidden, across the map.
 *   The job         a Weasel is asked to do one thing while they are out there. Maren pays for it when they are home.
 *
 * Both kinds of box are ordinary boxes of the map with `locked` set, so that nobody who drives themselves takes what is in them. All of it is on
 * the map of whoever it is for: {t: S2C.NOTE, stay: [{id, kind, label, name, text, at, area, opens, count, held}]}, sent only when it has changed.
 */
import { stepPapers, paperRows } from './papers.js';
import { SIM, STAY, MEET, pace } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { makeRng } from '../shared/core/rng.js';
import { inSector } from '../shared/world/sector.js';
import { zoneAt } from '../shared/world/floors.js';
import { busyPlaces } from '../shared/world/busy.js';
import { itemDef, itemsWhere, makeItem } from '../shared/items/registry.js';
import { makeInvGrid, addToGrid, carriedGrids } from '../shared/items/inventory.js';
import { closeIn } from './ai/brain.js';
import { tookPart } from './errands.js';
import { stepStop, stopRow } from './oneMore.js';
import { stepTraces, traceRows } from './trace.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), now = (raid) => raid.world.tick / SIM.HZ, there = (p) => !p.over && !p.awayAt && p.actor.alive;
const luck = (raid) => (raid.luck ||= makeRng(raid.seed ^ 0x2f6b19)), say = (p, text, objective = false) => p.conn.send({ t: S2C.NOTE, soft: true, text, objective });
const mates = (raid, p) => [...raid.players.values()].filter((q) => !q.over && q.side === p.side), clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const where = (raid, c) => zoneAt(raid.map, c.x, c.y, c.z)?.name || 'the open ground';
/** A box nobody has been at, that no job and no event is using, with nobody next to it. */
const free = (raid, sector) => [...raid.containers.values()].filter((c) => !c.soft && !c.host && !c.traced && inSector(sector, c) && !c.touched && !c.seenBy && !c.grid && !c.locked && !c.evidence && !c.drop && !c.rations && !c.dispatch && c.kind !== 'safe' &&
  ![...raid.players.values()].some((p) => p.actor.z === c.z && gap(p.actor, c) < 8 || p.courier?.id === c.id));

let shelves = null;
/** Things worth about `worth` marks in all, the dearest first. */
function hoard(rng, worth, [w, h]) {
  shelves ||= itemsWhere((d) => (['value', 'electronics'].includes(d.tag) || d.type === 'mod') && d.price >= 9000 && (d.rarity || 0) < 4 && !d.lineSupply && !d.fieldStock && !d.evidence && !d.extraFind && !d.big && !d.tied);
  const g = makeInvGrid(w, h); let left = worth;
  for (let k = 0; k < 6 && left > 8000; k++) {
    const fit = shelves.filter((d) => d.price <= left * 1.1 && d.price >= left * (k < 2 ? 0.3 : 0.12)); if (!fit.length) break;
    const d = rng.pick(fit); if (addToGrid(g, makeItem(d.id, { fir: true }))) left -= d.price;
  }
  for (const id of worth > 90000 ? ['med-kick', 'l-repairkit'] : ['med-tin']) addToGrid(g, makeItem(id, { fir: true }));
  return g;
}

// --- the strongbox ---------------------------------------------------------------------------------

function placeBox(raid) {
  const p = [...raid.players.values()].find(there); if (!p) return;
  const sector = p.actor.sector, boxes = free(raid, sector), rng = luck(raid);
  const best = busyPlaces(raid.map).filter((q) => inSector(sector, q, 4)).map((q) => ({ q, near: boxes.filter((c) => !c.soft && gap(c, q) < MEET.ROUND) })).filter(({ near }) => near.length);
  const at = best.length ? rng.pick(best.slice(0, 4)) : null, c = at ? rng.pick(at.near) : boxes.length ? rng.pick(boxes) : null;
  raid.timed = { done: true }; if (!c) return;
  const opens = Math.round(rng.range(...(raid.late ? STAY.BOX.OPEN_LATE : STAY.BOX.OPEN)) * pace(raid.map));
  c.grid = hoard(rng, STAY.BOX.WORTH[(raid.map.danger || 1) - 1], [6, 5]); c.locked = 'time'; c.opens = opens * SIM.HZ; c.time = STAY.BOX.TIME; c.stay = 'box';
  raid.timed = { id: c.id, x: c.x, y: c.y, z: c.z, place: at?.q.name || where(raid, c), box: c.name, opens };
}
/** What to say to somebody with their hands on it too early. Anybody can open either kind of box once it is time. */
export function timeLock(raid, c) {
  if (!c.stay) return null;
  if (c.opens > raid.world.tick) return `Time lock · Opens in ${clock((c.opens - raid.world.tick) / SIM.HZ)}`;
  c.locked = null; return null;
}
function stepBox(raid, t) {
  if (!raid.timed) { if (t >= 5) placeBox(raid); return; }
  const b = raid.timed; if (b.done) return;
  const all = (text) => { for (const p of raid.players.values()) if (!p.over && inSector(p.actor.sector, b)) say(p, text); };
  if (!b.told && t >= STAY.BOX.TELL * pace(raid.map)) { b.told = true; all(`Strongbox at ${b.place} · Time lock opens in ${Math.round((b.opens - t) / 60)} min · On your map`); }
  if (!b.called && t >= b.opens - STAY.BOX.CALL) { b.called = true; closeIn(raid, b, STAY.BOX.TEAMS); all(`Strongbox at ${b.place} opens in ${STAY.BOX.CALL} seconds · Others are on their way`); }
  if (!b.open && t >= b.opens) { b.open = true; all(`The strongbox at ${b.place} is open`); }
}

// --- leads -----------------------------------------------------------------------------------------

/** One at a time for each side, and not for ever. */
export function maybeLead(raid, p, chance, how) {
  if (!raid.nextWave || !there(p)) return null;
  const all = (raid.leads ||= []), mine = all.filter((q) => q.side === p.side), rng = luck(raid);
  if (mine.length >= STAY.LEAD.MOST || mine.some((q) => !q.done) || !rng.chance(chance)) return null;
  const [least, most] = STAY.LEAD.FROM, boxes = free(raid, p.actor.sector), far = boxes.filter((c) => gap(c, p.actor) > least && gap(c, p.actor) < most);
  const c = far.length ? rng.pick(far) : boxes.sort((a, b) => gap(b, p.actor) - gap(a, p.actor))[0]; if (!c) return null;
  c.grid = hoard(rng, STAY.LEAD.WORTH[(raid.map.danger || 1) - 1] * rng.range(0.8, 1.25), [5, 4]); c.locked = 'hidden'; c.opens = 0; c.time = STAY.LEAD.TIME; c.stay = 'lead';
  const lead = { id: c.id, side: p.side, n: all.length, x: c.x, y: c.y, z: c.z, place: where(raid, c), box: c.name }; all.push(lead);
  for (const q of mates(raid, p)) say(q, `${how}: something is hidden at ${lead.place} · On your map`, true);
  return lead;
}
/** Somebody has finished going through a box. */
export function foundIt(raid, p, c) {
  if (!c.stay) return; const kind = c.stay; c.stay = null;
  if (kind === 'box') {
    raid.timed.done = true; tookPart(raid, p, 'strongbox'); p.stats.xp += STAY.BOX.XP; jobDid(raid, p, 'strongbox');
    for (const q of raid.players.values()) if (!q.over) say(q, q.side === p.side ? `Strongbox opened · +${STAY.BOX.XP} XP` : 'Somebody has opened the strongbox', q === p);
    maybeLead(raid, p, STAY.LEAD.BOX, 'Under the lining'); return;
  }
  const lead = raid.leads.find((q) => q.id === c.id); lead.done = true; p.stats.xp += STAY.LEAD.XP;
  for (const q of raid.players.values()) if (!q.over && (q.side === lead.side || q === p)) say(q, q.side === p.side ? `Found it · +${STAY.LEAD.XP} XP` : 'Somebody else got to it first', q === p);
  maybeLead(raid, p, STAY.LEAD.AGAIN, 'There is a note with it');
}

// --- a Weasel's job -----------------------------------------------------------------------------

const TAGS = [['med', 'medical supplies'], ['tool', 'tools'], ['food', 'food or drink'], ['electronics', 'electronics']];
function giveJob(raid, p) {
  const rng = makeRng(raid.seed ^ (p.actor.id * 40503)), places = busyPlaces(raid.map).filter((q) => inSector(p.actor.sector, q, 4)), J = STAY.JOB;
  const roomy = places.filter((q) => [...raid.containers.values()].filter((c) => !c.soft && gap(c, q) < MEET.ROUND).length >= J.BOXES + 1), can = ['viper', 'finds', 'event'];
  if (roomy.length) can.push('search', 'search'); if (places.length >= J.PLACES) can.push('round'); if (raid.timed && !raid.timed.done) can.push('strongbox', 'strongbox');
  const kind = rng.pick(can), job = p.job = { kind, have: 0, n: 1 };
  if (kind === 'search') { const q = rng.pick(roomy); Object.assign(job, { n: J.BOXES, at: { x: q.x, y: q.y, z: 0 }, name: q.name, text: `Go through ${J.BOXES} boxes in or around ${q.name}` }); }
  else if (kind === 'viper') Object.assign(job, { n: J.VIPERS, name: 'Fewer Vipers', text: `Stop ${J.VIPERS} Vipers` });
  else if (kind === 'finds') { const [tag, what] = rng.pick(TAGS); Object.assign(job, { n: J.FINDS, tag, name: 'For the canteen', text: `Carry out ${J.FINDS} finds: ${what}` }); }
  else if (kind === 'event') Object.assign(job, { name: 'Be where it happens', text: 'Take part in any live event, or open the strongbox' });
  else if (kind === 'round') { rng.shuffle(places); job.places = places.slice(0, J.PLACES).map((q) => ({ id: q.id, name: q.name, x: q.x, y: q.y })); Object.assign(job, { n: J.PLACES, name: 'The round', text: `Look in at ${job.places.map((q) => q.name).join(', ')}` }); }
  else Object.assign(job, { name: 'First to the box', text: `Open the strongbox at ${raid.timed.place}`, at: { x: raid.timed.x, y: raid.timed.y, z: raid.timed.z } });
  say(p, `Maren has a job for you · ${job.text} · ${pay(raid).toLocaleString('en-US')} mk`);
}
const pay = (raid) => STAY.JOB.MONEY[(raid.map.danger || 1) - 1];
function count(p, n) {
  const j = p.job, was = j.have; if (n === was) return; j.have = Math.min(j.n, n);
  if (j.have > was) say(p, j.have >= j.n ? 'Maren’s job is done · Get out alive to be paid' : `Maren’s job · ${j.have} of ${j.n}`, j.have >= j.n);
}
/** They did something that might be it. */
export function jobDid(raid, p, what, c = null) {
  const j = p.job; if (!j || j.have >= j.n) return;
  if (what !== j.kind && !(j.kind === 'event' && what === 'strongbox')) return;
  if (what === 'search' && (!c || gap(c, j.at) >= MEET.ROUND)) return;
  count(p, j.have + 1);
}
function stepJob(raid, p, t) {
  if (!p.job) { if (t >= STAY.JOB.TELL) giveJob(raid, p); return; }
  const j = p.job;
  if (j.kind === 'finds') count(p, carriedGrids(p.inv).flatMap((g) => g.items).filter(({ item }) => item.fir && (j.tag === 'food' ? itemDef(item.id).eat : j.tag === 'med' ? itemDef(item.id).type === 'med' || itemDef(item.id).tag === 'medical' : itemDef(item.id).tag === j.tag)).length);
  if (j.kind === 'round') { for (const q of j.places) if (!q.been && !p.actor.z && gap(q, p.actor) < MEET.ROUND) q.been = true; count(p, j.places.filter((q) => q.been).length); }
}
/** It is over for them. Paid for only if they are home. */
export function jobDone(raid, p, how, detail) {
  const j = p.job; if (!j) return;
  const done = how === 'extracted' && j.have >= j.n; detail.job = { name: j.name, text: j.text, have: j.have, n: j.n, done, money: done ? pay(raid) : 0, rep: done ? STAY.JOB.REP : 0, xp: done ? STAY.JOB.XP : 0 };
  if (done) p.stats.xp += STAY.JOB.XP;
}

// --- telling them ----------------------------------------------------------------------------------

function listFor(raid, p) {
  const rows = [], b = raid.timed, at = ({ x, y, z }) => ({ x, y, z });
  if (b && !b.done && b.told && inSector(p.actor.sector, b)) rows.push({ id: 'box', kind: 'event', label: 'Strongbox', name: `Strongbox · ${b.place}`, text: b.open ? `The ${b.box} is open for whoever gets there` : `The ${b.box} has a time lock. Others have heard about it too`, at: at(b), opens: b.opens * SIM.HZ });
  for (const q of raid.leads || []) if (q.side === p.side && !q.done) rows.push({ id: 'lead/' + q.n, kind: 'activity', label: 'Lead', name: `Hidden at ${q.place}`, text: `Look in the ${q.box}${raid.map.floors[q.z]?.basement ? ' below ground' : q.z ? ' upstairs' : ''}`, at: at(q) });
  rows.push(...stopRow(raid, p), ...traceRows(raid, p), ...paperRows(raid, p));
  const j = p.job; if (j) rows.push({ id: 'job', kind: 'activity', label: 'Weasel job · Maren', name: j.name, text: j.have >= j.n ? 'Done. Get out alive to be paid' : j.text, count: `${j.have} of ${j.n}`, held: j.have >= j.n, at: j.have >= j.n ? undefined : j.at || at0(j.places?.find((q) => !q.been)) });
  return rows;
}
const at0 = (q) => q && { x: q.x, y: q.y, z: 0 };

/** Twice a second. */
export function stepStay(raid) {
  const t = now(raid); stepBox(raid, t); stepTraces(raid); stepPapers(raid); stepStop(raid, t, say);
  for (const p of raid.players.values()) {
    if (p.over) continue;
    if (p.role === 'scav' && there(p)) stepJob(raid, p, t);
    const rows = listFor(raid, p), key = JSON.stringify(rows);
    if (key !== (p.staySent ?? '[]')) { p.staySent = key; p.conn.send({ t: S2C.NOTE, soft: true, stay: rows }); }
  }
}
