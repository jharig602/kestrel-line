import { equipmentDrain } from '../../shared/items/outfit.js';
/**
 * What a bot lives on. The same items, the same rules and the same seconds as for a player: rounds come out of
 * a magazine that came out of a pocket, wounds are dressed with what is in the tin, and an empty stomach is an
 * empty stomach. Whatever they use up is not on them when you find them.
 *
 * brain.js decides when. This knows what they have, and does it. A bot without an inventory (a test) goes without.
 */

import { ACTION, AID, BOT, MOVE, NEEDS, SIM, SOUND, STRAIN } from '../../shared/tuning.js';
import { AMMO } from '../../shared/items/ammo.js';
import { weapon } from '../../shared/items/weapons.js';
import { itemDef, makeItem, valueOf, capacityOf, fitsMag } from '../../shared/items/registry.js';
import { legs } from './hires.js';
import { sizeOf, carriedGrids, carriedWeight, consume, countCarried, everyItem, locate, stow, takeItem } from '../../shared/items/inventory.js';
import { cancelReload, retrofit, service, spareLocations, swap } from '../../shared/items/magazines.js';
import { applyMed, holdsStill, usedUp, MED_FOR, URGENCY } from '../../shared/sim/medicine.js';
import { breathOf, canSprint, injuries, swayOf, workOf } from '../../shared/sim/health.js';
import { handsOf, hungry, needs, swallow, tension, thirsty, worthEating } from '../../shared/sim/strain.js';
import { reloadFactor, switchWork } from '../../shared/sim/weapon.js';
import { makeSound, NOISE } from '../../shared/sim/sound.js';
import { treatment } from '../../shared/sim/gestures.js';
import { PARTS } from '../../shared/items/body.js';

/** Something about this person that never changes, 0 to 1. Comes from their face, so it costs the raid no dice. */
export const trait = (a, n) => (a.face === undefined ? 0.5 : (Math.imul((a.face ^ Math.imul(n, 40503)) + n, 2654435761) >>> 8) % 1000 / 1000);
const between = ([lo, hi], x) => lo + (hi - lo) * x;

const things = (bot) => (bot.actor.inv ? [...everyItem({ inv: bot.actor.inv })] : []);
const calibre = (w) => weapon(w.id).calibre;

/** What they set out with besides makeKit(): how long since breakfast, a dressing, and enough rounds to be worth sending. */
export function provision(bot) {
  const a = bot.actor, inv = a.inv, put = (it) => stow({ inv }, it, ['pockets', 'bag']);
  a.thrift = BOT.THRIFT;
  a.food = between(BOT.FED[bot.kind], trait(a, 3)); a.water = between(BOT.FED[bot.kind], trait(a, 4));
  if (trait(a, 5) < BOT.BANDAGE[bot.kind]) put(makeItem('med-bandage', { fir: true }));
  for (const id of BOT.MEDICAL[bot.kind] || []) if (!things(bot).some((it) => it.id === id)) put(makeItem(id, { fir: true }));
  if (trait(a, 7) < BOT.DRINK[bot.kind] && !things(bot).some((it) => itemDef(it.id).eat)) put(makeItem('l-water', { fir: true }));
  if (trait(a, 9) < (AID.KITS[bot.kind] || 0)) put(makeItem('med-kick', { fir: true }));
  const w = a.weapon, more = Math.round(between(BOT.ROUNDS[bot.kind], trait(a, 6)));
  if (w && more) {
    let left = more;
    if (w.magazine) { const n = Math.min(left, w.mag); if (n && put(makeItem(w.magazine.id, { mag: n, ammoId: w.ammoId, fir: true }))) left -= n; }
    for (const most = itemDef(w.ammoId).stack; left > 0; left -= most) put(makeItem(w.ammoId, { n: Math.min(most, left), fir: true }));
  }
  takeStock(bot);
}

/** After anything they carry has changed. */
export function takeStock(bot) {
  const a = bot.actor, w = a.weapon; if (!a.inv) return;
  retrofit(w);
  const spare = w ? spareLocations(a.inv, w) : [];
  a.magSource = spare[0]?.root || null;
  a.reserve = !w ? 0 : itemDef(w.id).magId ? spare[0]?.item.mag || 0 : countCarried(a.inv, w.ammoId);
  const all = things(bot);
  bot.loose = !w || !itemDef(w.id).magId ? 0 : all.reduce((n, it) => n + (AMMO[it.id]?.calibre === calibre(w) ? it.n : 0), 0);
  bot.spareRounds = (w && itemDef(w.id).magId ? spare.reduce((n, s) => n + s.item.mag, 0) : a.reserve) + bot.loose;
  bot.meds = all.filter((it) => itemDef(it.id).fixes).length;
  bot.reviver = all.some((it) => itemDef(it.id).revive);
  bot.kg = carriedWeight(a.inv);
  // One awkward item failing to fit says nothing about smaller supplies.
  bot.full = [a.inv.bag, a.inv.pockets].every(g => !g || g.items.reduce((n,e) => {
    const [w,h] = sizeOf(e.item,e.r);
    return n + w*h;
  },0) >= g.w*g.h);
}
/** The best thing they have for getting somebody else up, and one use of it gone. */
export const reviver = (bot) => things(bot).filter((it) => itemDef(it.id).revive).sort((x, y) => itemDef(y.id).revive - itemDef(x.id).revive)[0] || null;
export function spend(raid, bot, it) { it.left = (it.left ?? itemDef(it.id).uses ?? 1) - 1; if (it.left <= 0) takeItem({ inv: bot.actor.inv }, it.uid); if (bot.conn) raid.refresh(bot); else takeStock(bot); }

/** Every round they have for what is in their hands. */
export const roundsLeft = (bot) => (bot.actor.inv ? (bot.actor.weapon?.mag || 0) + (bot.spareRounds || 0) : 999);
export const lowOnRounds = (bot) => roundsLeft(bot) < (bot.actor.weapon ? weapon(bot.actor.weapon.id).magSize : 0) * BOT.LOW_ROUNDS;
/** Something to shoot with, now or after a reload. Loose rounds in a pocket are not. */
export const canShoot = (bot) => { const a = bot.actor, w = a.weapon; return !!w && (w.mag > 0 || a.reserve !== 0); };
/** Nothing to shoot with in their hands, on their hip, or in a pocket. */
export const spent = (bot) => !!bot.actor.inv && !canShoot(bot) && !bot.loose;
/** Whatever else they are wearing that still has something in it. False if that is nothing. */
export const rearm = (bot) => canShoot(bot) || draw(bot, 'sidearm') || draw(bot, 'primary');
/** Worth starting a reload: what goes in is a good deal more than what comes out. Otherwise two half-full magazines take turns for ever. */
export const worthReloading = (bot) => { const a = bot.actor, w = a.weapon; return a.reserve === null || (itemDef(w.id).magId && w.magazine !== undefined ? a.reserve >= w.mag + Math.max(3, weapon(w.id).magSize * 0.25) : a.reserve > 0); };

/** Debit loose rounds as soon as they enter the gun, before combat can drop this kit. */
export function settleLoad(bot) {
  const a = bot.actor, w = a.weapon;
  if (!a.inv || !w?.loaded) return;
  if (a.reserve !== null) consume(carriedGrids(a.inv), w.ammoId, w.loaded);
  w.loaded = 0;
  takeStock(bot);
}

/** Every tick: exchange magazines and account for unsteady hands. */
export function stepKit(raid, bot) {
  const a = bot.actor, w = a.weapon; if (!a.inv) return;
  if (w?.swapPending) { delete w.swapPending; const next = spareLocations(a.inv, w)[0]; if (next) swap(w, locate({ inv: a.inv }, next.item.uid)); takeStock(bot); }
  const reloading = w?.reloading > 0;
  if (reloading && !bot.wasReloading) {
    raid.world.sounds.push(makeSound(NOISE.RELOAD, a.x, a.y, a.z, SOUND.HANDLING_LOUDNESS, a.id, raid.world.tick));
    if (raid.rng.chance(tension(a) * STRAIN.FUMBLE)) w.reloading += STRAIN.FUMBLE_SECONDS;
  }
  bot.wasReloading = reloading;
  // Going along with you and nobody to fight, they go at your pace, and have breath for as long as you do.
  const along = bot.employer && !bot.target && bot.state === 'walk' && !bot.order.hold;
  if (bot.employer) legs(bot, along);
  if (along) { const l = bot.employer.actor; a.burden = Math.min(a.burden, l.burden); if (a.stamina < l.stamina) { a.stamina = l.stamina; a.winded &&= l.winded; } }
  if ((raid.world.tick + bot.phase) % BOT.UPKEEP) return;
  needs(a, SIM.DT * BOT.UPKEEP);
  a.burden = (1 + Math.max(0, (bot.kg || 0) - MOVE.FREE_KG) * MOVE.DRAIN_PER_KG) * equipmentDrain(a.inv?.equip) * breathOf(a.health) * (thirsty(a) ? NEEDS.DRY_BREATH : 1);
  if (along) a.burden = Math.min(a.burden, bot.employer.actor.burden);
}

/** Change to another gun they are wearing. False if it is no better than what they have. */
export function draw(bot, slot) {
  const a = bot.actor, to = a.inv?.equip[slot], from = a.weapon;
  if (!to || to === from || a.hand === slot || !(to.mag > 0 || spareLocations(a.inv, to).length)) return false;
  if (from) cancelReload(from);
  a.hand = slot; a.weapon = to; bot.wasReloading = false; bot.burst = 0; bot.pull = false;
  to.cooldown = from ? switchWork(a, from, to) * reloadFactor(a) : 0; // empty hands have nothing to put away
  takeStock(bot);
  return true;
}
/** Back to the big one, once there is something to put in it. */
export const drawPrimary = (bot) => bot.actor.hand !== 'primary' && draw(bot, 'primary');

// --- jobs: things done with both hands, standing still ---------------------------------------

function start(raid, bot, job) {
  const a = bot.actor;
  bot.job = { ...job, left: job.time, back: bot.state === 'hide' ? 'hide' : 'idle' };
  bot.state = 'fix'; bot.path = null; a.busy = true; a.pinned = !!job.still;
  raid.world.sounds.push(makeSound(NOISE.HANDLING, a.x, a.y, a.z, SOUND.HANDLING_LOUDNESS, a.id, raid.world.tick));
  return true;
}
export function dropJob(bot) { if (bot.job) { bot.job = null; bot.actor.busy = bot.actor.pinned = false; } }

/** Something in their pockets that puts a destroyed limb back together. */
const mends = (it) => !!itemDef(it.id).fixes?.includes('blacked');
export const ruined = (h) => PARTS.some((q) => h.parts[q].blacked);
export const canMend = (bot) => ruined(bot.actor.health) && things(bot).some(mends);
/** Take something for the pain, if there is any: it mends nothing, but they can run and hold a gun straight for a while. */
export function dull(raid, bot) {
  const a = bot.actor; if (!a.inv || a.pain > 0 || canSprint(a.health) && swayOf(a.health) <= BOT.LIMB.SWAY) return false;
  const it = things(bot).filter((q) => itemDef(q.id).buff === 'pain').sort((x, y) => valueOf(x) - valueOf(y))[0]; if (!it) return false;
  const def = itemDef(it.id);
  return start(raid, bot, { kind: 'heal', uid: it.uid, motion: treatment(def), time: def.time * workOf(a.health) * handsOf(a) });
}

/** See to the worst wound that something in their pockets can do something about. A destroyed limb only if there is time for it: `calm`. */
export function treat(raid, bot, calm = false) {
  const a = bot.actor, h = a.health; if (!bot.meds) return false;
  const share = (i) => h.parts[i.part].hp / h.parts[i.part].max, have = things(bot);
  const list = injuries(h).filter((i) => (i.kind !== 'wounded' || share(i) < BOT.TREAT_BELOW) && (calm || i.kind !== 'blacked'))
    .sort((x, y) => URGENCY.indexOf(x.kind) - URGENCY.indexOf(y.kind) || share(x) - share(y));
  for (const i of list) for (const id of MED_FOR[i.kind]) {
    const it = have.find((q) => q.id === id); if (!it) continue;
    const def = itemDef(id);
    return start(raid, bot, { kind: 'heal', uid: it.uid, part: i.part, still: holdsStill(def, h, i.part), motion: treatment(def), time: def.time * workOf(h) * handsOf(a) });
  }
  return false;
}
/** Get one of theirs up, with what either of them has on them. aid.js finishes it. */
export function lift(raid, bot, mate) {
  const it = reviver(bot) || reviver(mate); if (!it) return false;
  const def = itemDef(it.id), a = bot.actor;
  return start(raid, bot, { kind: 'lift', id: mate.actor.id, to: mate.actor.id, motion: treatment(def), time: def.time * workOf(a.health) * handsOf(a) });
}
/** Bleeding, broken, or badly enough hurt to do something about it. */
export function needsTreating(h) {
  for (const p of Object.values(h.parts)) if (p.bleed || p.fractured || !p.blacked && p.hp < p.max * BOT.TREAT_BELOW) return true;
  return false;
}

const edible = (a, it) => { const e = itemDef(it.id).eat; return e && !e.calm && (a.water < BOT.PECKISH && e.water > 0 || a.food < BOT.PECKISH && e.food > 0) && worthEating(a, e); };
export const peckish = (bot) => bot.actor.water < BOT.PECKISH || bot.actor.food < BOT.PECKISH;
/** They put it down a moment ago because of a noise. It is too soon to pick it up again. */
const startled = (raid, bot) => raid.world.tick * SIM.DT - bot.handsAt < BOT.STARTLED;
/** Eat or drink the cheapest thing that helps, like anybody would. */
export function snack(raid, bot) {
  const a = bot.actor; if (!a.inv || !peckish(bot) || startled(raid, bot)) return false;
  const it = things(bot).filter((q) => edible(a, q)).sort((x, y) => valueOf(x) - valueOf(y))[0]; if (!it) return false;
  const def = itemDef(it.id);
  return start(raid, bot, { kind: 'eat', uid: it.uid, motion: !def.eat.food || def.eat.water > def.eat.food ? 'drink' : 'eat', time: def.time });
}

/**
 * Loose rounds into an empty magazine, one at a time. The one in the gun has to come out first, the same as for a player, so that is only for
 * somebody with no other, and next to nothing left in it. It goes back in like any spare: reload.
 */
export function packRounds(raid, bot) {
  const a = bot.actor, w = a.weapon; if (!bot.loose || !w || w.reloading > 0 || w.mag > 0 && a.reserve > 0 && startled(raid, bot)) return false;
  const have = things(bot), ammo = have.find((it) => AMMO[it.id]?.calibre === calibre(w)); if (!ammo) return false;
  const mags = have.filter((it) => itemDef(it.id).type === 'magazine' && fitsMag(w, it) && it.mag < capacityOf(it)).sort((x, y) => y.mag - x.mag);
  let into = mags[0];
  if (!into && itemDef(w.id).magId && w.magazine && !a.reserve && w.mag <= capacityOf(w) / 3) {
    const uid = w.magazine.uid;
    if (service({ inv: a.inv }, { op: 'eject', uid: w.uid })) return false;
    into = locate({ inv: a.inv }, uid).item; takeStock(bot);
  } else if (!into && !itemDef(w.id).magId && w.mag < capacityOf(w)) into = w;
  if (!into) return false;
  const n = Math.min(capacityOf(into) - into.mag, bot.loose, BOT.PACK_AT_ONCE), each = ACTION.ROUND * handsOf(a);
  return start(raid, bot, { kind: 'pack', op: 'load', uid: into.uid, ammo: ammo.id, n, each, time: n * each });
}

/** One tick of it. True when it is finished, or there is nothing left to do it with. */
export function stepJob(raid, bot, raiseUp = null) {
  const job = bot.job, a = bot.actor, ctx = { inv: a.inv }; if (!job) return true;
  job.left -= SIM.DT;
  if (job.kind === 'pack') {
    let pressed = false;
    for (; job.n > 0 && job.left <= (job.n - 1) * job.each + 1e-6; job.n--) { pressed = true; if (service(ctx, { op: 'load', uid: job.uid, ammo: job.ammo, one: true })) job.n = 1; }
    if (pressed) takeStock(bot);
    if (job.n > 0) return false;
  } else if (job.left > 0) return false;
  else if (job.kind === 'lift') { dropJob(bot); raiseUp?.(raid, bot, raid.drivers.get(job.id)); return true; }
  else {
    const it = things(bot).find((q) => q.uid === job.uid), def = it && itemDef(it.id);
    if (it && job.kind === 'heal' && def.buff) { a[def.buff] = def.dur; if (def.thirst) a.water = Math.max(0, a.water - def.thirst); spend(raid, bot, it); }
    else if (it && job.kind === 'heal') { applyMed(def, it, a.health, job.part, hungry(a) ? NEEDS.WEAK_MEND : 1); if (usedUp(it)) takeItem(ctx, it.uid); }
    if (it && job.kind === 'eat') { swallow(a, def.eat); it.left = (it.left ?? def.uses ?? 1) - 1; if (it.left <= 0) takeItem(ctx, it.uid); }
  }
  dropJob(bot); takeStock(bot);
  return true;
}

// --- looking for more ------------------------------------------------------------------------

/** What they are short of. It sends them looking, and it is what they reach for first. */
export function short(bot) {
  if (!bot.actor.inv) return {};
  return { rounds: lowOnRounds(bot), meds: !bot.meds, limb: ruined(bot.actor.health) && !canMend(bot), food: peckish(bot) && !things(bot).some((it) => edible(bot.actor, it)) };
}
/** How badly they want this one, 0 for not specially. */
export function wants(bot, it, need = short(bot)) {
  const def = itemDef(it.id), w = bot.actor.weapon;
  if (need.rounds && w && (AMMO[it.id]?.calibre === calibre(w) || def.type === 'magazine' && it.mag > 0 && fitsMag(w, it))) return 3;
  if (need.meds && def.fixes || need.limb && mends(it)) return 2;
  if (need.food && def.eat && !def.eat.calm) return 2;
  return 0;
}
