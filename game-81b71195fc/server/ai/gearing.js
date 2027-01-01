/**
 * Somebody who works for you, gearing up as you go (the user asked for it, for Vipers and Roughnecks alike): better armour, a better helmet or gun, a pistol if they
 * have none, and rounds and dressings when they are short. Numbers in HIRE.GEAR.
 *
 * YOU COME FIRST. They go through what you have looked at and left, and only then: never what somebody has open, and nothing unopened until it has lain there a good while.
 * What the Bunk Room gave them (`bot.issued`) is not yours to sell, so it is gone once they change out of it. What they found is on them if they fall.
 */
import { inReach } from './reach.js';
import { HIRE, SIM } from '../../shared/tuning.js';
import { fitsMag, itemDef } from '../../shared/items/registry.js';
import { AMMO } from '../../shared/items/ammo.js';
import { armourItem } from '../../shared/items/armour.js';
import { weapon } from '../../shared/items/weapons.js';
import { gridsIn, stow, takeItem, everyItem } from '../../shared/items/inventory.js';
import { S2C } from '../../shared/net/protocol.js';
import { short, takeStock, wants } from './supplies.js';

const G = HIRE.GEAR, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), now = (raid) => raid.world.tick * SIM.DT;
const fits = (gun, it) => AMMO[it.id] && AMMO[it.id].calibre === weapon(gun.id).calibre || itemDef(it.id).type === 'magazine' && fitsMag(gun, it);
const roundsOf = (it) => (AMMO[it.id] ? it.n || 0 : it.mag || 0);
/** What armour is worth to whoever has it on: its class, and what is left of it. */
export const plate = (it) => (it?.maxDurability ? armourItem(it.id).class * (it.durability / it.maxDurability) : 0); // a chest rig has none
/** Out of the old vest into the new one, or a pocket. What does not go in stays in the old one. */
export function moveOver(inv, old) { for (const e of [...(old.pack?.items || [])]) { old.pack.items.splice(old.pack.items.indexOf(e), 1); if (!stow({ inv }, e.item, ['bag', 'pockets'])) old.pack.items.push(e); } }
const price = (it) => (it ? itemDef(it.id).price * (it.durability < 40 ? 0 : 1) : 0);
const inside = (c) => (c.item ? [{ g: null, item: c.item }] : [...gridsIn({ loot: c.grid })].flatMap(([, g]) => g.items.map((e) => ({ g, item: e.item }))));

/** What in there would do them good: [{ slot?, item }], the best for each place and then what they are short of. */
export function gains(bot, c) {
  const e = bot.actor.inv.equip, all = inside(c).map((q) => q.item), out = [], best = (type, worth, ok = () => true) => all.filter((it) => itemDef(it.id).type === type && ok(it)).sort((p, q) => worth(q) - worth(p))[0];
  for (const slot of ['body', 'helmet']) { const it = best(slot, plate); if (it && plate(it) > plate(e[slot]) + 0.3) out.push({ slot, item: it }); }
  const dry = !e.primary || !bot.spareRounds && !(e.primary.mag > 0), enough = (it) => (it.mag || 0) + all.filter((q) => q !== it && fits(it, q)).reduce((n, q) => n + roundsOf(q), 0) >= (dry ? 1 : G.ROUNDS);
  const gun = best('weapon', price, (it) => !itemDef(it.id).sidearm && enough(it));
  if (gun && price(gun) > (dry ? 0 : price(e.primary) * G.BETTER)) out.push({ slot: 'primary', item: gun });
  const pistol = !e.sidearm && best('weapon', price, (it) => itemDef(it.id).sidearm && it.mag > 0); if (pistol) out.push({ slot: 'sidearm', item: pistol });
  const need = short(bot), w = out.find((q) => q.slot === 'primary')?.item;
  for (const it of all) if (w ? fits(w, it) : wants(bot, it, need)) out.push({ item: it });
  return out;
}

/** The nearest thing worth stopping for, and allowed: a body, a box you have been in, or something on the ground. */
export function pickings(raid, bot, at) {
  const a = bot.actor, t = now(raid), held = new Set([...raid.players.values()].filter((p) => !p.over && p.open !== null).map((p) => p.open)); let best = null, far = G.REACH;
  const busy = new Set(raid.bots.filter((b) => b !== bot && b.picking).map((b) => b.picking.id));
  const look = (c) => {
    if (held.has(c.id)) { c.heldAt = t; return; }
    if (c.z !== a.z || c.locked || c.dispatch || busy.has(c.id) || gap(c, at) > G.REACH || c.corpse && raid.names.get(c.corpse)?.kind === 'player') return;
    c.lainAt ??= t; if (c.heldAt === undefined ? !c.corpse && !c.item || t - c.lainAt < G.LEFT : t - c.heldAt < G.AFTER) return;
    const d = gap(c, a); if (d < far && gains(bot, c).length) { far = d; best = { id: c.id, x: c.x, y: c.y, z: c.z, until: null }; }
  };
  for (const id of held) { const c = raid.containers.get(id); if (c) c.heldAt = t; }
  for (const c of raid.ground.values()) look(c);
  for (const c of raid.containers.values()) if (c.grid && c.heldAt !== undefined) look(c);
  return best;
}

/** Has it in hand. `putBack(grid, item, pockets)` leaves something behind, `wear(actor)` is wearKit. */
export function gearUp(raid, bot, id, putBack, wear) {
  const c = raid.containers.get(id) || raid.ground.get(id), a = bot.actor, inv = a.inv; if (!c || c.dispatch || c.locked || !inReach(raid,a,c) || [...raid.players.values()].some((p) => p.open === id)) return [];
  const got = [], pockets = c.grid?.parts?.pockets || c.grid, take = (it) => (c.item ? (raid.ground.delete(id), it) : takeItem({ loot: c.grid }, it.uid));
  const leave = (it) => { if (!bot.issued?.has(it.uid) && c.grid) putBack(pockets, it, pockets); };
  for (const { slot, item } of gains(bot, c)) {
    const it = take(item); if (!it) continue;
    if (slot) {
      const old = inv.equip[slot]; inv.equip[slot] = it; got.push(it); if (old) { if (slot === 'body') moveOver(inv, old); leave(old); }
      // Rounds for a gun they no longer have only fill their pockets.
      if (slot === 'primary') { a.hand = 'primary'; if (old) for (const q of [...everyItem({ inv })]) if (q !== it && (AMMO[q.id] || itemDef(q.id).type === 'magazine') && fits(old, q) && !fits(it, q) && !(inv.equip.sidearm && fits(inv.equip.sidearm, q))) { const x = takeItem({ inv }, q.uid); if (x) leave(x); } }
    } else if (stow({ inv }, it, ['bag', 'pockets'])) got.push(it);
    else if (c.item) raid.ground.set(id, c); else putBack(pockets, it, pockets);
  }
  if (!got.length) return got;
  c.touched = true; wear(a); takeStock(bot); a.looks = null;
  const worn = got.filter((it) => Object.values(inv.equip).includes(it)), names = worn.map((it) => itemDef(it.id).name);
  bot.employer?.conn?.send({ t: S2C.NOTE, text: `${a.name} ${names.length ? `took ${names.join(' and ')}` : 'picked up some supplies'}`, soft: true });
  return got;
}
