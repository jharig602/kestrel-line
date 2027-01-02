/**
 * Rivals (the user's yes): a Viper who killed you and got away with it turns up again in a later raid, with the same name, the same face and
 * gear, a bit more experience, and your gun if they took it. Stop them and there is a bounty, and the gun is on them. RIVAL has the numbers.
 *
 * They take the place of somebody in a Viper team that was there anyway, as far off as there is, so there is never one more Viper for it, and
 * they do not know where you are. One at most in a raid, in Viper raids only.
 *
 * A GUN IS IN ONE PLACE. Insured, Marchetti gets it back and they never had it. While anybody of yours is still out there it stays on your body,
 * for them to pick up. And `carried` takes it off the rival's name the moment somebody else has it.
 */
import { RIVAL } from '../shared/tuning.js';
import { bountyOf, shown } from '../shared/data/rivals.js';
import { makeRng } from '../shared/core/rng.js';
import { ITEMS, itemDef, makeItem } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { everyItem, stow, takeItem } from '../shared/items/inventory.js';
import { spawnBot, removeBot } from './raid.js';

export { shown };

const WORN = ['body', 'helmet', 'backpack', 'ears', 'eyes', 'face'], SLOTS = ['primary', 'secondary', 'sidearm'];
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Somebody has been killed as a Viper. Returns the rival it made, or made worse, or null. `left` is what was on them, `ids` what insurance is fetching. */
export function gotAway(p, player, killerId, left, ids) {
  const raid = player.raidRef, bot = raid.bots?.find((b) => b.actor.id === killerId), a = bot?.actor;
  if (!a || a.kind !== 'contractor' || !a.alive || a.health.down || bot.employer || (player.actor.level || 1) < RIVAL.LEVEL) return null;
  const known = bot.rival && p.rivals.find((r) => r.id === bot.rival.id), ours = [...raid.players.values()].some((q) => q !== player && q.side === player.side && !q.over && q.actor.alive);
  if (!known && !makeRng(raid.seed ^ Math.imul(a.id, 0x9e3779b1) ^ 0x51ab).chance(RIVAL.ESCAPES)) return null;
  const r = known || { id: `${raid.seed >>> 0}.${a.id}`, name: a.name, face: a.face, times: 0, gun: null, worn: {} };
  r.times++; r.map = raid.mapId; r.wait = RIVAL.WAIT;
  r.level = Math.min((player.actor.level || 1) + RIVAL.ABOVE, Math.max(r.level || 0, a.level || 1) + RIVAL.LEARNS);
  r.worn = Object.fromEntries(WORN.map((k) => [k, a.inv.equip[k]?.id]).filter(([, id]) => id)); r.weapon ||= a.weapon?.id || null;
  const candidate = !ours && !r.gun && SLOTS.map((k) => player.inv.equip[k]).find((it) => it && left.includes(it) && !ids.includes(it.uid));
  // The rival takes ownership of this specific gun. Even in an open raid,
  // it cannot remain in the searchable original body as a second copy.
  const body=raid.ground.get('c'+player.actor.id);
  const gun=candidate&&body?.grid&&takeItem({loot:body.grid},candidate.uid,true);
  if (gun) { const { pack, ...it } = gun; r.gun = { ...it, fir: false }; raid.bodyChanged?.(body.id); }
  if (!known) { p.rivals.push(r); while (p.rivals.length > RIVAL.MOST) p.rivals.splice(Math.max(0, p.rivals.findIndex((q) => !q.gun && q !== r)), 1); }
  // Until the raid is over for everybody, somebody may still get them.
  (raid.grudges ||= new Map()).set(a.id, [...(raid.grudges.get(a.id) || []), { profileId: player.profileId, id: r.id }]);
  return { ...shown(r), sure: !ours, took: !!gun };
}

/** Before the first tick, with everybody in: is one of theirs out here today? `people` is [[player, profile]]. */
export function comeAgain(raid, people) {
  const rng = makeRng(raid.seed ^ 0x3a7f19), due = [];
  for (const [player, p] of people) for (const r of p.rivals || []) { if (r.wait > 0) { r.wait--; continue; } due.push([player, r]); }
  if (!due.length || !rng.chance(RIVAL.COMES)) return null;
  const [player, r] = rng.pick(due), all = [...raid.players.values()].map((q) => q.actor), off = (b) => Math.min(...all.map((a) => far(a, b.actor)));
  // Not whoever leads, and nobody in a patrol, whose gear sets the pace for the others.
  const seat = raid.bots.filter((b) => b.kind === 'contractor' && !b.employer && b.leader && !b.section).sort((a, b) => off(b) - off(a))[0];
  if (!seat || off(seat) < RIVAL.FAR) return null;
  const { x, y, z } = seat.actor, { leader, orders, leaveAt, squad, home } = seat; removeBot(raid, seat);
  const bot = spawnBot(raid, 'contractor', { x, y, z }, squad, { leader, home, level: r.level, name: r.name, face: r.face, grade: RIVAL.GRADE, fit: (inv) => dress(inv, r) });
  if (orders !== undefined) bot.orders = orders; if (leaveAt !== undefined) bot.leaveAt = leaveAt;
  if(r.gun)for(const it of everyItem({inv:bot.actor.inv}))if(it.uid===r.gun.uid)it.trophy={uid:it.uid,rival:player.profileId};
  bot.rival = { id: r.id, profileId: player.profileId, side: player.side, gun: r.gun?.uid || null, bounty: bountyOf(r) }; raid.rival = bot;
  return { bot, player, r: shown(r) };
}
function dress(inv, r) {
  for (const [k, id] of Object.entries(r.worn)) {
    if (!ITEMS[id] || inv.equip[k]?.id === id) continue;
    const old = inv.equip[k]; inv.equip[k] = null; const it = makeItem(id, { condition: 0.9, fir: true }); inv.equip[k] = it;
    for (const e of old?.pack?.items || []) stow({ inv }, e.item, ['bag', 'pockets']);
  }
  const mine = r.gun && WEAPONS[r.gun.id] ? structuredClone(r.gun) : null, gun = mine || (WEAPONS[r.weapon] && !itemDef(r.weapon).sidearm ? makeItem(r.weapon, { condition: 0.92, fir: true }) : null);
  if (!gun) return;
  const slot = itemDef(gun.id).sidearm ? 'sidearm' : 'primary', was = inv.equip[slot];
  if (!mine && was?.id === gun.id) return;
  if (gun.ammoId !== was?.ammoId && !mine && was) gun.ammoId = makeItem(gun.id).ammoId;
  Object.assign(gun, { mag: WEAPONS[gun.id].magSize, jam: 0, reloading: 0, cooldown: 0, recoil: 0, sinceShot: 999, justFired: false, triggerHeld: false }); if (gun.durability < 40) gun.durability = 40;
  inv.equip[slot] = gun;
  // What fitted the gun they have not got any more, for what fits this one.
  if (was) for (const g of [inv.pockets, inv.bag, ...Object.values(inv.equip).map((it) => it?.pack)]) if (g?.items) g.items = g.items.filter((e) => e.item.id !== was.ammoId && e.item.id !== was.magazine?.id);
  if (gun.magazine) stow({ inv }, makeItem(gun.magazine.id, { mag: 99, ammoId: gun.ammoId, fir: true }), ['bag', 'pockets']);
  stow({ inv }, makeItem(gun.ammoId, { n: 40, fir: true }), ['bag', 'pockets']);
}

/** Somebody who was a rival, or had just become one, is dead. Returns what each save should hear: [{ profileId, id, paid, text }]. */
export function fell(raid, a, killerId, load) {
  const out = [], bot = raid.rival?.actor === a ? raid.rival : null, by = raid.drivers.get(killerId), side = by?.employer?.side ?? (by?.conn ? by.side : null);
  const told = [...(raid.grudges?.get(a.id) || []), ...(bot ? [bot.rival] : [])]; raid.grudges?.delete(a.id); if (bot) raid.rival = null;
  for (const { profileId, id } of told) {
    const p = load(profileId), r = p?.rivals.find((q) => q.id === id); if (!r) continue;
    p.rivals.splice(p.rivals.indexOf(r), 1);
    const owner = [...raid.players.values()].find((q) => q.profileId === profileId), paid = side !== null && owner?.side === side ? bountyOf(r) : 0; p.money += paid;
    out.push({ profileId, id, paid, text: paid ? `${r.name} is dead · Bounty ${paid.toLocaleString('en-US')} mk${r.gun ? ` · They have your ${itemDef(r.gun.id).name}` : ''}` : `${r.name} was killed by somebody else${r.gun ? ` · Your ${itemDef(r.gun.id).name} is out there` : ''}` });
  }
  return out;
}
/** Your gun, and they put it down for a better one: from then on it is whoever's picks it up. True if it changed anything. */
export function carried(raid, load) {
  const bot = raid.rival, mine = bot?.rival; if (!mine?.gun || [...everyItem({ inv: bot.actor.inv })].some((it) => it.uid === mine.gun)) return null;
  const p = load(mine.profileId), r = p?.rivals.find((q) => q.id === mine.id); mine.gun = null; if (!r?.gun) return null; r.gun = null; return p;
}
