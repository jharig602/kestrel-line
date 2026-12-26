/**
 * One connected person: who they are, and everything they can ask for outside a raid.
 *
 * Every request is { op, ... } and gets exactly one answer. Whatever changed is pushed as a
 * whole fresh profile rather than a delta: a profile is a few kilobytes, and a menu that
 * can never disagree with the server is worth more than the bytes.
 */

import { S2C } from '../shared/net/protocol.js';
import { build } from './builds.js';
import { service } from '../shared/items/magazines.js';
import { itemDef } from '../shared/items/registry.js';
import { makeInventory, moveItem, topUp, locate, takeItem, stow, addToGrid, everyItem, takeCash, EQUIP_SLOTS } from '../shared/items/inventory.js';
import { mapIds, mapDef } from '../shared/world/maps/index.js';
import { levelOf } from '../shared/data/traders.js';
import { newProfile, loadProfile, saveProfile, hasSave, perksOf } from './profiles.js';
import * as eco from './economy.js';
import * as care from './care.js';
import { broughtHome } from '../shared/data/recovery.js';
import * as quests from './quests.js';
import * as record from './record.js';
import { SIM, SCAVENGER } from '../shared/tuning.js';
import { routeAccess, lockReason } from '../shared/data/routes.js';
import { whose, levelAs, coatOf, tally } from '../shared/data/sides.js';
import { openRaid, raidWith } from './matchmaker.js';
import { joinRaid, rejoin, leaveRaid, raidAsk } from './raid.js';

const online = new Map();
const profileOf = (id) => loadProfile(id);
/** Milliseconds other people get with your body before what is insured on it is sent home. */
const PICKED_OVER = 90000;

export function hello(conn, m) {
  let p = loadProfile(m.token);
  const name = String(m.name || '').replace(/[^\w .'-]/g, '').trim().slice(0, 18);
  if (!p) {
    p = newProfile(name || `Contractor ${Math.floor(Math.random() * 900 + 100)}`);
    if (hasSave(m.token)) { console.error(`[save] ${m.token} cannot be read; left where it is`); p.mail.push('Your old save could not be read. It has been kept, and this is a fresh start.'); }
  }
  // One body per person. A second window takes over from the first.
  const other = online.get(p.id);
  if (other && other !== conn) { const r = other.raid; other.profile = null; other.raid = null; if (r) leaveRaid(r, other, { linger: true }); other.close('opened somewhere else'); }
  conn.profile = p;
  online.set(p.id, conn);
  record.arrived(p);
  eco.tickMarket(Date.now(), Math.random, profileOf);
  eco.collect(p);
  push(conn);
  const live = raidWith(p.id);
  if (live && rejoin(live, p.id, conn)) conn.raid = live;
}

export function goodbye(conn) {
  if (conn.raid) leaveRaid(conn.raid, conn, { linger: true });
  if (conn.profile && online.get(conn.profile.id) === conn) { online.delete(conn.profile.id); saveProfile(conn.profile); }
}

/** What the client sees of a profile. The id doubles as the login, so it goes only to its owner. */
function push(conn) {
  const p = conn.profile;
  conn.send({
    t: S2C.PROFILE,
    p: {
      token: p.id, name: p.name, money: p.money, xp: p.xp, inv: p.inv, stash: p.stash, traders: p.traders, quests: p.quests,
      builds: p.builds || {}, stations: p.stations, skills: p.skills, body: p.body, scav: p.scav, miner: p.miner, sides: p.sides, insured: p.insured, stats: p.stats, last: p.last || null, mail: p.mail || [],
      haul: p.haul, returns: p.returns.map((r) => ({ at: r.at, n: r.items.length, from: r.from })), insureCost: eco.insuranceQuote(p),
    },
    now: Date.now(),
  });
}

const OPS = {
  saveBuild: build, applyBuild: build,
  move: (p, m) => moveItem({ inv: p.inv, stash: p.stash }, m.uid, m.to, m.n),
  /** Shift-click: from the stash onto you, or from you into the stash. */
  quick: (p, m) => {
    const ctx = { inv: p.inv, stash: p.stash };
    const at = locate(ctx, m.uid);
    if (!at) return 'That is no longer there';
    if (at.c !== 'stash') return moveItem(ctx, m.uid, { c: 'stash' });
    const { grid, entry } = at;
    grid.items.splice(grid.items.indexOf(entry), 1);
    if (stow({ inv: p.inv }, at.item)) return null;
    grid.items.push(entry);
    return 'No room on you';
  },
  topUp: (p, m) => topUp({ inv: p.inv, stash: p.stash }, m.uid),
  ...Object.fromEntries(['load', 'unload', 'insert', 'eject', 'fit', 'strip'].map(op =>
    [op, (p, m) => service({ inv: p.inv, stash: p.stash }, m)])),
  sort: (p) => {
    const items = p.stash.items.map((e) => e.item).sort((a, b) => {
      const A = itemDef(a.id), B = itemDef(b.id);
      return B.w * B.h - A.w * A.h || A.type.localeCompare(B.type) || a.id.localeCompare(b.id);
    });
    const old = p.stash.items;
    p.stash.items = [];
    if (items.every((it) => addToGrid(p.stash, { ...it }))) return null;
    p.stash.items = old;
    return 'Too full to sort';
  },
  discard: (p, m) => (locate({ inv: p.inv, stash: p.stash }, m.uid)?.item.keys?.length ? eco.KEYS_ON : takeItem({ inv: p.inv, stash: p.stash }, m.uid) ? null : 'Empty the backpack first'),
  buy: (p, m) => eco.buy(p, m.from, m.id, m.n),
  sell: (p, m) => eco.sell(p, m.to, m.uid),
  exchange: (p, m) => eco.exchange(p, m.id),
  haul: (p, m) => eco.settleHaul(p, m.keep, m.sell),
  repair: (p, m) => eco.repair(p, m.uid, !!m.kit),
  insure: (p) => eco.insure(p),
  collect: (p) => (eco.collect(p) ? null : 'Nothing has arrived yet'),
  // Up to now it mended at the old speed.
  upgrade: (p, m) => { care.settle(p); return eco.upgrade(p, m.id); },
  coins: (p) => eco.takeCoins(p),
  heal: (p, m) => care.treat(p, m.uid),
  eat: (p, m) => care.eat(p, m.uid),
  patch: (p) => care.patch(p),
  accept: (p, m) => quests.accept(p, m.id),
  give: (p, m) => quests.handOver(p, m.id, m.goal),
  finish: (p, m) => quests.turnIn(p, m.id),
  fleaBuy: (p, m) => { const e = eco.fleaBuy(p, m.id, profileOf); eco.saveMarket(); return e; },
  fleaList: (p, m) => { const e = eco.fleaList(p, m.uid, m.price); eco.saveMarket(); return e; },
  mailRead: (p) => { p.mail = []; return null; },
  rename: (p, m) => { const n = String(m.name || '').replace(/[^\w .'-]/g, '').trim().slice(0, 18); if (!n) return 'Pick a name'; p.name = n; return null; },
};

/** Requests that only read. No save, no push. */
const VIEWS = {
  flea: (p) => { eco.tickMarket(Date.now(), Math.random, profileOf); return { offers: eco.fleaView(p) }; },
  /** Every raid they have been on, to be exported. */
  report: (p) => record.report(p),
  repairQuote: (p, m) => { const at = locate({ inv: p.inv, stash: p.stash }, m.uid); return { trader: at && eco.repairQuote(p, at.item, false), kit: at && eco.repairQuote(p, at.item, true) }; },
};

export function ask(conn, m) {
  const p = conn.profile;
  const answer = (err, data) => conn.send({ t: S2C.ANSWER, i: m.i, err: err || undefined, data });
  if (!p || typeof m.op !== 'string') return answer('Not signed in');

  if (m.op === 'here') {
    const me = conn.raid?.players.get(conn.id);
    record.here(p, me && !me.over ? (conn.raid.world.tick - me.startTick) / SIM.HZ : 0);
    return answer(null);
  }
  // How smoothly the raid that just ended ran on their machine. Allowed until they are back at the menu, and after.
  if (m.op === 'ran') { record.ran(p, m.ran); return answer(null); }
  if (m.op === 'deploy') return answer(deploy(conn, m));
  if (m.op === 'leave') { abandon(conn); return answer(null); }
  if (conn.raid) return answer(raidAsk(conn.raid, conn, m));
  if (Object.hasOwn(VIEWS, m.op)) return answer(null, VIEWS[m.op](p, m));
  if (!Object.hasOwn(OPS, m.op)) return answer('Unknown request');

  let err;
  try { err = OPS[m.op](p, m); } catch (e) { console.error(`[ask] ${m.op}`, e); err = 'That did not work'; }
  if (!err) { saveProfile(p); push(conn); }
  answer(err);
}

function deploy(conn, m) {
  const p = conn.profile;
  if (conn.raid) return 'Already deployed';
  if (!mapIds().includes(m.map)) return 'No such place';
  const def = mapDef(m.map);
  const scav = m.role === 'scav', side = scav ? 'scav' : 'contractor';
  const access = routeAccess(p, def)[side];
  if (!access.open) return lockReason(def, access);
  if (scav && Date.now() < p.scav.at) return 'Nobody will lend you a coat yet';
  if (!scav && !p.inv.equip.primary && !p.inv.equip.secondary) return 'Take a weapon. Any weapon';

  if (m.ask) return null;                       // Only asking whether you could. They load the map first, then come back.

  const raid = openRaid(m.map, { shared: !!m.shared, onEnd: ended, onProgress: progressed });
  conn.raid = raid;
  // The raid gets its own copy. The one in the profile is what you get back if the server dies.
  const inv = scav ? null : structuredClone(p.inv);
  const coat = scav ? coatOf(p) : null;
  if (scav) p.scav.at = Date.now() + coat.wait * 60000;
  const player = joinRaid(raid, conn, p.name, { inv, role: scav ? 'scav' : 'pmc', profileId: p.id, perks: perksOf(p, side), body: scav ? null : care.settle(p), grade: coat?.grade, finds: coat?.finds, lacks: quests.lacking(p) });
  player.held = [];
  player.raidRef = raid;
  p.stats.raids++; p.sides[side].raids++;
  saveProfile(p);
  record.began(p, player, { map: m.map, touch: m.touch });
  return null;
}

/** Back to the menu. Doing it while alive is leaving your body behind. */
function abandon(conn) {
  const raid = conn.raid;
  if (!raid) return;
  const me = raid.players.get(conn.id);
  if (me && !me.over && me.actor.alive) { me.gaveUp = true; me.actor.health.alive = false; me.actor.health.causeOfDeath = 'thorax'; me.actor.alive = false; return; }
  leaveRaid(raid, conn);
  conn.raid = null;
  push(conn);
}

function progressed(player, what, info) {
  const p = loadProfile(player.profileId);
  if (p && quests.progress(p, what, info, player.held || (player.held = []), player.role === 'scav' ? 'scav' : 'contractor')) {
    // The counts go along, or the list on the map would show what is already done until they are home.
    const jobs = whose(p, player.role === 'scav' ? 'scav' : 'contractor').quests;
    player.conn.send({ t: S2C.NOTE, text: what === 'visit' ? 'Been there. Now get out alive' : 'Task updated', soft: true, reached: player.held, jobs: Object.fromEntries(Object.entries(jobs).filter(([, st]) => st.s === 'active').map(([id, st]) => [id, st.g])) });
  }
}

const TRAINING = { endurance: (s) => s.seconds, marksman: (s) => s.damage, medic: (s) => s.healed, scavenge: (s) => s.opened };

/** A raid is over for one person. Work out what they keep and tell them the whole story. */
function ended(player, r) {
  const p = loadProfile(player.profileId);
  if (!p) return;
  const out = r.how === 'extracted';
  const scav = player.role === 'scav';
  const side = scav ? 'scav' : 'contractor', who = whose(p, side), before = levelOf(who.xp), rep = p.scav.rep;

  // Notes are only notes out there. Dead, that leaves what was in the secure container.
  r.detail.banked = takeCash(out ? [player.inv.pockets, player.inv.bag, player.inv.secure] : scav ? [] : [player.inv.secure]);
  p.money += r.detail.banked;
  if (out) {
    if (scav) {
      // Borrowed clothes come home with you. It all waits until they have said what to keep.
      p.haul.push(...everyItem({ inv: player.inv })); r.detail.haul = p.haul.length;
    } else {
      p.inv = player.inv;
      p.money = Math.max(0, p.money - (r.detail.fee || 0));
      // Still wearing it, so nothing to claim. Cover lasts one trip.
    }
    // Places you reached count now that you are back, for whichever side you went as.
    quests.settleHeld(p, player.held || []);
    quests.progress(p, 'extract', { map: r.map, via: r.detail.via }, [], side);
  } else {
    if (!scav) {
      const secure = player.inv.secure;
      const left = [];
      for (const s of EQUIP_SLOTS) if (player.inv.equip[s]) left.push(player.inv.equip[s]);
      p.inv = makeInventory();
      p.inv.secure = secure;
      const ids = p.insured.slice();
      // Written down at once, so nothing that happens to the server in the next minute and a half can
      // lose it. Where other people might get to the body first, what they took is crossed off later.
      eco.claim(p, left, Date.now() + PICKED_OVER);
      if (player.raidRef.open && ids.length) setTimeout(crossOff, PICKED_OVER, p.id, ids, player.raidRef, r.corpseId);
      r.detail.insured = left.filter((it) => ids.includes(it.uid)).length;
    }
  }
  if (!scav) { p.insured = []; p.body = broughtHome(player.actor, Date.now()); }
  who.xp += r.stats.xp;
  for (const s of [p.stats, p.sides[side]]) tally(s, r.how, r.stats.kills.length, r.stats.looted);
  if (scav) {
    // Coming home is what they think well of you for. Killing one of them is what they do not.
    const own = r.stats.kills.filter((k) => k.kind === 'scav').length;
    p.scav.rep = Math.max(0, p.scav.rep + (out && r.seconds >= SCAVENGER.STAYED ? SCAVENGER.OUT : 0) - own * SCAVENGER.BETRAYED);
  } else for (const [k, f] of Object.entries(TRAINING)) p.skills[k] = (p.skills[k] || 0) + f({ ...r.stats, seconds: r.seconds });

  p.last = { ...r, role: player.role, at: Date.now(), levelUp: levelOf(who.xp) > before ? levelOf(who.xp) : 0, rep: p.scav.rep - rep };
  saveProfile(p);
  try { record.ended(p, player, r); } catch (e) { console.error('[record]', e); }
  player.conn.send({ t: S2C.RESULT, r: p.last });
}

/** Take off the delivery whatever is no longer on the body: somebody else is wearing it. */
export function crossOff(id, insuredIds, raid, corpseId) {
  const p = loadProfile(id), body = raid.ground.get(corpseId);
  if (!p || !body) return;
  const there = new Set(body.grid.items.map((e) => e.item.uid));
  for (const r of p.returns) r.items = r.items.filter((it) => !insuredIds.includes(it.uid) || there.has(it.uid));
  p.returns = p.returns.filter((r) => r.items.length);
  saveProfile(p);
  const conn = online.get(id);
  if (conn && !conn.raid) push(conn);
}

export function saveAll() { for (const c of online.values()) if (c.profile) saveProfile(c.profile); eco.saveMarket(); }

