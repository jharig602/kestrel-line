import { chooseSide } from '../shared/data/hawks.js';
import { RECIPES } from '../shared/data/workshop.js';
import { GUNS, alreadyKnown } from './strange.js';
import { storyOf } from '../shared/data/gunStory.js';
import { soundRivals } from '../shared/data/rivals.js';
import { BIVOUAC, rung } from '../shared/tuning.js';
import { logOf } from '../shared/data/dispatch.js';
import { chapter } from '../shared/data/line.js';
import {mendWall} from './trophies.js';
import { BOSSES } from '../shared/data/threat.js';
import { mendCrew } from './crewList.js';
import { settleLockers } from './lockers.js';
import { awardHonors } from '../shared/data/honors.js';
import { records } from '../shared/data/diversions.js';
import { mendReturnBody } from './returnBody.js';
/**
 * Who people are between raids. One JSON file each, owned by the server.
 *
 * Your kit stays in the file while you are out and is only rewritten when the raid ends, so
 * a server crash mid-raid costs you nothing. Dying costs you everything; crashing does not.
 */

import { validateFeed } from '../shared/items/feed.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { cancelReload, retrofit } from '../shared/items/magazines.js';
import { capacityOf, CURRENCIES, makeItem, hasItem, itemDef, newUid, defaultAmmo } from '../shared/items/registry.js';
import { quest } from '../shared/data/quests.js';
import { NEST, makeInventory, makeInvGrid, addToGrid, stow, canPlace, findSpot } from '../shared/items/inventory.js';
import { wholeBody, mendBody } from '../shared/data/recovery.js';
import { noRecord, tally, whose, levelAs } from '../shared/data/sides.js';
import { inheritableCases, newWardrobe, mendWardrobe, fitSecure, fitPockets, wornPerks } from '../shared/data/clothing.js';
import { mendParts, cornerOf } from '../shared/data/projects.js';
import { trainingOf, exercises } from '../shared/data/training.js';
import { rescaleXp, thirdLevel, XP_CURVE, TRADERS, STASH_ROWS, SKILLS, skillLevel } from '../shared/data/traders.js';

const memoryStore = () => { const m = new Map(); return { read: (f) => m.get(f) ?? null, write: (f, text) => { m.set(f, text); } }; };

/** Where saves go: read(file) gives text or null. Nothing is kept until somebody says where. */
let store = memoryStore();
export function useStore(s) { store = s; loaded.clear(); }

const loaded = new Map();
export function forgetProfile(id) { loaded.delete(id); }
const VALID = /^[a-f0-9]{32}$/;
export const randomHex = (bytes) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');

export function readJson(file) {
  try { return JSON.parse(store.read(file)); } catch { return null; }
}
export const hasFile = (file) => typeof store.read(file) === 'string';
export function writeJson(file, value) { store.write(file, JSON.stringify(value)); }

/** What a save looks like. Raise it when mend() has to do something it cannot tell from the save itself. */
export const SAVE_VERSION = 3;

/** Everything a person has, with nothing in it. */
const blank = () => ({
  xpCurve: XP_CURVE, pastimes: {}, logistics:logOf({}),
  inv: makeInventory(), stash: makeInvGrid(10, STASH_ROWS[0]),
  traders: Object.fromEntries(TRADERS.map((t) => [t.id, { rep: 0, spent: 0 }])),
  quests: {}, stations: {}, parts: {}, workouts: {}, needsSoak: {}, skills: Object.fromEntries(Object.keys(SKILLS).map((k) => [k, 0])),
  insured: [], returns: [], mail: [], lost: [],
  /** What the scavenger brought home and has not said keep or sell about yet. shared/data/haul.js. */
  haul: [], buyback: [], fleaOffers: [], visitCreditFixed: true,
  /** The contractor's wounds, hunger and thirst, as they were at `at`. */
  body: wholeBody(),
  /** Who sleeps in the Bunk Room. shared/data/crew.js. */
  crew: [],
  /** Clothes: bought once, and never lost. shared/data/clothing.js. */
  bosses: [], trophies:mendWall(), wardrobe: newWardrobe(),
  /** 'hawk', or null for a Viper. Chosen once, before the first raid: shared/data/hawks.js. */
  faction: null, sided: false,
  /** How many people were stopped with each gun, either role, and which gun they are being asked to try. server/strange.js */
  firsts: {}, strange: {},
  /** Vipers who killed them and got away. server/rivals.js */
  rivals: [], returnBody: null,
  /** Coins in the miner, as a fraction, and when that was true. */
  miner: { at: 0, done: 0 },
  /** Everything a scavenger has that a contractor does not. `at` is when the next coat is ready. */
  scav: { xp: 0, rep: 0, at: 0, quests: {} },
  /** `stats` is every raid there has been, whoever went. `sides` is the same, one at a time. */
  stats: noRecord(), sides: { contractor: noRecord(), scav: noRecord() },
});

/** What a parcel from the Workshop was made of, so that it can be stopped and the parts come back. */
const jobOf = (j) => {
  const r = j && RECIPES.find((q) => q.id === j.id); if (!r) return {};
  const used = (Array.isArray(j.used) ? j.used : []).filter((u) => Array.isArray(u) && r.needs[u[0]] && u[1] > 0 && u[1] <= r.needs[u[0]]).map(([id, n, fir]) => [id, Math.floor(n), !!fir]);
  return { job: { id: r.id, station: r.station, start: Number(j.start) || 0, used } };
};

export function newProfile(name, cases = [], side) {
  const p = { id: randomHex(16), name, created: Date.now(), money: 45000, xp: 0, ...blank() };
  if (side) chooseSide(p, side);
  p.wardrobe.owned = inheritableCases({ wardrobe: { owned: cases } });
  fitSecure(p);
  const ctx = { inv: p.inv };
  const gun = makeItem('carbine-line', { condition: 0.9 });
  p.inv.equip.primary = gun;
  for (const id of ['rig-canvas', 'helm-liner', 'bag-sling']) stow(ctx, makeItem(id, { condition: 0.95 }));
  p.magVersion = 1;
  for (let i = 0; i < 2; i++) stow(ctx, makeItem(gun.magazine.id, { mag: 20 }));
  for (const [id, n] of [['545-standard', 20], ['med-tin', 1], ['med-bandage', 1], ['med-tourniquet', 1], ['l-water', 1]]) stow(ctx, makeItem(id, { n }));
  for (const [id, n] of [['pistol-mk3', 1], ['9mm-ball', 50], ['545-standard', 60], ['545-standard', 60], ['smg-rattle', 1], ['9mm-ball', 60], ['rig-canvas', 1], ['med-tin', 1], ['med-bandage', 1], ['med-splint', 1], ['l-water', 1], ['bag-sling', 1]]) {
    addToGrid(p.stash, makeItem(id, { n, condition: 0.8 }));
  }
  loaded.set(p.id, p);
  saveProfile(p);
  return p;
}

export function loadProfile(id) {
  if (typeof id !== 'string' || !VALID.test(id)) return null;
  if (loaded.has(id)) return loaded.get(id);
  const file = `profiles/${id}.json`;
  // A save that will not read is not a person who does not exist. Go back to the one before it.
  let p = null, repairVisit = false, together = false;
  for (const f of [file, `${file}.last`]) {
    p = usable(readJson(f), id);
    if (!p) continue;
    repairVisit = !p.visitCreditFixed; together = !p.sides;
    // Nor is one that cannot be put right. Both copies stay where they are.
    try { mend(p); break; } catch (e) { console.error(`[save] ${f} could not be mended`, e); p = null; }
  }
  if (!p) return null;
  if (together) divide(p);
  // Old snapshots could clear the visit after the notification. Only the
  // latest result records actual zone IDs. Never infer visits from zone counts.
  if (repairVisit) {
    p.visitCreditFixed = true;
    const last = p.last, job = p.quests.m4;
    if (job?.s === 'active' && !job.g[0] && last?.role === 'pmc' &&
        last.how === 'extracted' && last.map === 'checkpoint' &&
        Array.isArray(last.stats?.zones) && last.stats.zones.includes('warehouse')) {
      job.g[0] = 1;
      p.mail.push('Condition Report — Your last extraction confirms the Transit Warehouse visit. Your search count is unchanged.');
    }
  }
  if (p.xpCurve!==XP_CURVE) {
    p.xp=rescaleXp(p.xp,p.xpCurve);p.scav.xp=rescaleXp(p.scav.xp,p.xpCurve);p.xpCurve=XP_CURVE;
    const fell=[['Viper','contractor'],['Weasel','scav']].map(([n,s])=>[n,thirdLevel(whose(p,s).xp),levelAs(p,s)]).filter(([,a,b])=>b<a);
    if(fell.length)p.mail.push('Levels past 5 now take more XP. You kept all the XP you had, and it now makes you '+fell.map(([n,a,b])=>`${n} level ${b} (was ${a})`).join(' and ')+'. Your jobs, money and gear are as they were.');
  }
  if (!p.magVersion) {
    const gun = p.inv.equip.primary || p.inv.equip.secondary || p.inv.equip.sidearm;
    if (gun?.magazine) stow({ inv: p.inv, stash: p.stash }, makeItem(gun.magazine.id), ['bag', 'pockets', 'stash']);
    p.magVersion = 1;
  }
  loaded.set(id, p);
  saveProfile(p);
  return p;
}

/**
 * The first time a save from before there were two sides is opened. The contractor keeps every bit of it, as
 * nobody can say now which part was earned in a borrowed coat. The scavenger is given what the raid log can still prove.
 */
function divide(p) {
  const log = [readJson(`raids/${p.id}.json`), readJson(`raids/${p.id}.json.last`)].find(Array.isArray) || [];
  for (const r of log) {
    if (!r || !Array.isArray(r.kills)) continue;
    const scav = r.role === 'scav', s = p.sides[scav ? 'scav' : 'contractor'];
    s.raids++;
    if (['extracted', 'killed', 'missing'].includes(r.how)) tally(s, r.how, r.kills.length, Number(r.found) || 0);
    if (scav) { p.scav.xp += Math.max(0, Number(r.xp) || 0); if (r.how === 'extracted') p.scav.rep++; }
  }
  if (p.stats.raids) p.mail.push('Viper and Weasel now level up separately. Your Viper kept everything.');
}

const usable = (p, id) => (p && typeof p === 'object' && p.id === id && p.inv && typeof p.inv === 'object' && p.stash ? p : null);

/** Somebody's file is there, whether or not it can be read. */
export const hasSave = (id) => typeof id === 'string' && VALID.test(id) && store.read(`profiles/${id}.json`) !== null;

/** Two copies, one after the other, so whatever goes wrong halfway there is always a whole one. */
export function saveProfile(p) {
  awardHonors(p);
  p.v = SAVE_VERSION;
  writeJson(`profiles/${p.id}.json`, p); writeJson(`profiles/${p.id}.json.last`, p);
}

/**
 * Make any save this game ever wrote into one it can use today, and lose nothing doing it.
 *
 * Things the game does not know - made by a newer copy of it, or since taken out - would throw on
 * every lookup. They go in `lost` instead of the bin, and come back by themselves when a version that
 * knows them opens the save.
 */
export function mend(p) {
  const fresh = blank(), list = (x) => (Array.isArray(x) ? x : []), count = (x, d) => (Number.isFinite(x) ? x : d);
  const lost = [], back = list(p.lost), seen = new Set(), UID = typeof newUid();

  p.faction = p.faction === 'hawk' ? 'hawk' : null; p.sided = p.sided === true;
  p.name = typeof p.name === 'string' && p.name ? p.name : 'Viper';
  p.money = Math.max(0, count(p.money, 0)); p.xp = Math.max(0, count(p.xp, 0)); p.created = count(p.created, Date.now());
  for (const k of ['stations', 'skills', 'stats', 'quests', 'traders']) p[k] = { ...fresh[k], ...(p[k] && typeof p[k] === 'object' ? p[k] : {}) };
  for (const t of Object.keys(p.traders)) p.traders[t] = { rep: count(p.traders[t]?.rep, 0), spent: count(p.traders[t]?.spent, 0) };
  for (const [k, v] of Object.entries(p.skills)) p.skills[k] = count(v, 0);
  for (const [k, v] of Object.entries(p.stats)) p.stats[k] = count(v, 0);
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  p.firsts = obj(p.firsts) ? Object.fromEntries(Object.entries(p.firsts).filter(([id, n]) => GUNS.includes(id) && Number.isFinite(n) && n > 0)) : alreadyKnown(p.skills);
  p.strange = Object.fromEntries(['gun', 'kind'].filter((k) => obj(p.strange?.[k]) && typeof p.strange[k].id === 'string').map((k) => [k, { turn: count(p.strange[k].turn, 0), id: p.strange[k].id }]));
  p.needsSoak = Object.fromEntries(Object.keys(exercises).filter(id=>p.stations.tub && p.needsSoak?.[id]===true).map(id=>[id,true]));
  p.workouts = Object.fromEntries(Object.keys(exercises).map(id=>[id,Math.max(0,count(p.workouts?.[id],0))]));
  p.parts = mendParts(p);
  p.logistics=logOf(p);
  p.pastimes = records(p.pastimes);
  p.insured = list(p.insured); p.mail = list(p.mail);
  const c = p.scav && typeof p.scav === 'object' ? p.scav : {}, sides = p.sides && typeof p.sides === 'object' ? p.sides : {};
  p.scav = { xp: Math.max(0, count(c.xp, 0)), rep: Math.max(-6, count(c.rep, 0)), at: count(c.at, count(p.scavAt, 0)), quests: c.quests && typeof c.quests === 'object' ? c.quests : {} };
  delete p.scavAt;
  // Older raid histories stored enemy classes only. The most recent
  // debrief can still prove individual boss IDs on a pre-checklist save.
  const ids=Array.isArray(p.bosses)?p.bosses:
    list(p.last?.stats?.kills).filter(k=>k?.kind==='boss').map(k=>k.boss);
  p.trophies=mendWall(p.trophies);
  p.bosses=Object.keys(BOSSES).filter(id=>ids.includes(id));
  p.crew = mendCrew(p);
  if(p.crew.length||Array.isArray(c.crew)){
    p.scav.crew=c.crew;
    p.scav.crew=mendCrew(p,true);
  }
  p.body = mendBody(p.body); p.wardrobe = mendWardrobe(p.wardrobe);
  p.miner = { at: Math.max(0, count(p.miner?.at, 0)), done: Math.max(0, count(p.miner?.done, 0)) };
  p.sides = Object.fromEntries(Object.entries(fresh.sides).map(([k, none]) => [k, Object.fromEntries(Object.entries(none).map(([n, v]) => [n, count(sides[k]?.[n], v)]))]));

  // A job whose goals have changed since keeps what still means something.
  for (const jobs of [p.quests, p.scav.quests]) for (const [id, st] of Object.entries(jobs)) {
    const q = quest(id);
    if (!st || !['active', 'done'].includes(st.s)) delete jobs[id];
    else if (q) st.g = q.goals.map((_, i) => count(list(st.g)[i], 0));
  }

  let deep = 0;
  /** This item as we can use it, or null if it has gone to `lost`. */
  const sound = (it) => {
    if (!it || typeof it.id !== 'string') return null;
    if (!hasItem(it.id)) { lost.push(it); return null; }
    // Two things with one number are one thing to everybody who asks for it.
    if (typeof it.uid !== UID || !it.uid || seen.has(it.uid)) it.uid = newUid();
    seen.add(it.uid); it.n = Math.max(1, count(it.n, 1));
    const d = itemDef(it.id);
    if (it.story !== undefined) { const s = d.type === 'weapon' && storyOf(it); if (s) it.story = s; else delete it.story; }
    for (const [k, v] of Object.entries(makeItem(it.id))) if (typeof v === 'number' && k !== 'uid' && it[k] !== undefined && !Number.isFinite(it[k])) it[k] = v;
    if (d.points) {
      // One from before it had points is unused. Keep the same UID, position and raid-find status.
      it.left=Math.min(d.uses,Math.floor(count(it.left,d.uses)));
      if(it.left<=0)return null;
    }
    if (d.type === 'magazine') {
      it.n = 1;
      if (!hasItem(it.ammoId) || itemDef(it.ammoId).type !== 'ammo') { it.mag = 0; it.ammoId = defaultAmmo(d.gunId); }
      it.mag = Math.min(d.capacity, Math.max(0, Math.floor(count(it.mag, 0))));
    }
    // Deeper than the game lets anybody put them is a save somebody wrote by hand.
    if (d.grid && it.pack) { if (deep > NEST) it.pack = null; else { deep++; it.pack = grid(it.pack, null); deep--; } if (it.pack) [it.pack.w, it.pack.h] = d.grid; else delete it.pack; } else delete it.pack;
    if (d.type === 'wallet') {
      it.cash = Math.min(d.room, Math.max(0, Math.floor(count(it.cash, 0))));
      let room = d.room - it.cash;
      if (it.funds) it.funds = list(it.funds).flatMap(e => {
        const coin = e?.item;
        if (!room || !CURRENCIES.includes(coin?.id)) return [];
        const n = Math.min(room,itemDef(coin.id).stack,Math.floor(count(coin.n,0)));
        if (n <= 0) return [];
        room -= n;
        return [{item:{id:coin.id,uid:coin.uid || newUid(),n,fir:!!coin.fir}}];
      });
    } else delete it.funds;
    if (d.type === 'keyring') it.keys = list(it.keys).filter((k) => sound(k) && itemDef(k.id).type === 'key').slice(0, d.room);
    if (d.type === 'weapon') {
      // What is in the gun is an item too. The gun gets an ordinary one in its place.
      if (it.magazine && (!hasItem(it.magazine.id) || itemDef(it.magazine.id).type !== 'magazine')) {
        if (typeof it.magazine.id === 'string' && !hasItem(it.magazine.id)) lost.push(it.magazine);
        delete it.magazine;
      }
      retrofit(it);
      if (!it.mods || typeof it.mods !== 'object' || Array.isArray(it.mods)) it.mods = {};
      if (it.magazine === null) it.mag = 0;
      if (!hasItem(it.ammoId) || itemDef(it.ammoId).type !== 'ammo') { it.ammoId = defaultAmmo(it.id); it.mag = 0; }
      it.mag = Math.max(0, count(it.mag, 0)); cancelReload(it); it.jam = 0;
      for (const [slot, m] of Object.entries(it.mods || {})) if (m && !hasItem(m.id)) { if (typeof m.id === 'string') lost.push(m); it.mods[slot] = null; }
    }
    if (it.layers && (d.type==='magazine' || d.type==='weapon'))
      validateFeed(it,WEAPONS[d.gunId || it.id].calibre,capacityOf(it));
    return it;
  };
  const grid = (g, like) => {
    if (!g || !Array.isArray(g.items)) return like;
    for (const k of ['w', 'h']) if (!Number.isInteger(g[k]) || g[k] < 1 || g[k] > 5000) g[k] = like?.[k] || 1;
    g.items = g.items.filter((e) => e && sound(e.item));
    return g;
  };
  p.stash = grid(p.stash, fresh.stash);
  p.stash.h = Math.max(p.stash.h, rung(STASH_ROWS, p.stations.shelves) + (p.stations.armory || 0));
  p.inv.equip = { ...fresh.inv.equip, ...(p.inv.equip || {}) };
  for (const [slot, it] of Object.entries(p.inv.equip)) if (it) p.inv.equip[slot] = sound(it);
  p.inv.pockets = grid(p.inv.pockets, fresh.inv.pockets); fitPockets(p); p.inv.secure = grid(p.inv.secure, fresh.inv.secure); fitSecure(p);
  // A backpack nobody knows takes nothing with it: what was inside is delivered.
  const inside = p.inv.bag ? grid(p.inv.bag, null) : null;
  p.returns = list(p.returns).map((r) => ({ at: count(r?.at, 0), from: r?.from || 'Lost property', items: list(r?.items).filter(sound), ...jobOf(r?.job) })).filter((r) => r.items.length);
  p.inv.bag = p.inv.equip.backpack ? inside || makeInvGrid(...itemDef(p.inv.equip.backpack.id).grid) : null;
  // Return misplaced gear from imported saves without deleting it.
  if (p.inv.equip.sidearm && !itemDef(p.inv.equip.sidearm.id).sidearm) {
    p.returns.push({ at: 0, from: 'Lost property', items: [p.inv.equip.sidearm] });
    p.inv.equip.sidearm = null;
  }
  if (inside && !p.inv.bag && inside.items.length) p.returns.push({ at: 0, from: 'Lost property', items: inside.items.map((e) => e.item) });

  /** Everything where it can be seen and picked up: in its box, and not on top of something else. */
  const loose = [], tidy = (g) => {
    if (!g) return;
    const was = g.items, out = []; g.items = [];
    for (const e of was) { tidy(e.item.pack); if (canPlace(g, e.item, e.x, e.y, e.r)) g.items.push(e); else out.push(e.item); }
    for (const item of out) { const at = findSpot(g, item); if (at) g.items.push({ item, ...at }); else loose.push(item); }
  };
  for (const it of Object.values(p.inv.equip)) tidy(it?.pack);
  for (const g of [p.stash, p.inv.pockets, p.inv.bag, p.inv.secure]) tidy(g);
  if (loose.length) p.returns.push({ at: 0, from: 'Lost property', items: loose });

  p.haul = list(p.haul).filter(sound);
  p.rivals = soundRivals(p.rivals, sound);
  // These travel in the save. The host supplies all public IDs and seller information.
  p.fleaOffers = list(p.fleaOffers).flatMap(row => {
    const item = sound(row?.item);
    if (!item) return [];
    const { price, until } = row;
    if (!Number.isInteger(price) || price < 1 || price >= 1e8 || !Number.isFinite(until) ||
        !item.fir || item.pack?.items.length || item.keys?.length || item.funds?.length || item.cash) {
      p.returns.push({ at: 0, from: 'Flea market', items: [item] });
      return [];
    }
    return [{ item, price, until }];
  });
  p.buyback = list(p.buyback).filter(r => typeof r?.id === 'string' && Number.isSafeInteger(r.price) && r.price > 0 && sound(r.item));
  p.returnBody = mendReturnBody(p.returnBody,seen,sound);

  const found = back.filter((it) => it && hasItem(it.id) && sound(it));
  if (found.length) p.returns.push({ at: 0, from: 'Lost property', items: found });
  p.lost = [...back.filter((it) => it && !hasItem(it.id)), ...lost];
  settleLockers(p);
  return p;
}

/** What your skills and Bivouac change in a raid, as plain multipliers. Skills are the contractor's, the corner is the scavenger's, and the rest of the Bivouac is everybody's. */
export function perksOf(p, side = 'contractor') {
  const s = (k) => (side === 'scav' ? 0 : skillLevel(p.skills[k] || 0, k)), st = p.stations, worn = side === 'scav' ? {} : wornPerks(p), corner = side === 'scav' ? cornerOf(p) : {};
  return {
    stamina: (1 - s('endurance') * 0.035) * (worn.stamina || 1) * (corner.stamina || 1), quiet: (1 - .02*s('stealth')) * (worn.quiet || 1), thrift: worn.thrift || 1, carry: (worn.carry || 0) + s('strength')+(chapter(p)>=6?2:0),
    heal: (chapter(p)>=4 ? .92 : 1)*(1 - s('medic') * 0.03) * rung(BIVOUAC.HEAL, st.infirmary) * (worn.heal || 1),
    search: (chapter(p)>=2 ? .92 : 1)*(1 - s('scavenge') * 0.035) * rung(BIVOUAC.SEARCH, st.radio) * (corner.search || 1),
    patch: corner.patch || 1, pockets: corner.pockets || null,
    training: trainingOf(side === 'scav' ? {} : p.skills),
    money: p.money,
  };
}
