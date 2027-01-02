import { everyItem, WEAPON_SLOTS, EQUIP_SLOTS, fitsSlot, compatibleWear } from '../../shared/items/inventory.js';
import { itemDef, valueOf, fitsMag } from '../../shared/items/registry.js';
import { WEAPONS } from '../../shared/items/weapons.js';
import { AMMO } from '../../shared/items/ammo.js';
import { kitNeeds } from '../../shared/items/dump.js';

/**
 * Dress from the stash and every box in it: the best of each thing you own, rounds for the gun, and something to
 * stop a bleed. Ordinary moves, one at a time, so the server applies its usual rules. `mine` gives the profile as it
 * is now, `ask(op, args)` makes a move and answers {err}.
 */
export async function kitUp(mine, ask, rules, squad) {
  const stash = () => [...everyItem({ stash: mine().stash })], bag = () => [...everyItem({ inv: mine().inv })], equip = () => mine().inv.equip;
  const by = (ok) => stash().filter(ok).sort((a, b) => valueOf(b) - valueOf(a));
  const calibre = (it) => AMMO[it.id]?.calibre;
  // What cannot be worn, for whatever reason, is passed over for the next best.
  const wear = async (slot, list) => {
    for (const it of list) { if (equip()[slot]) return; if (fitsSlot(slot, it) && compatibleWear(equip(), slot, it)) await ask('move', { uid: it.uid, to: { c: 'equip', slot } }); }
  };
  const isGun = (side) => (it) => itemDef(it.id).type === 'weapon' && !!itemDef(it.id).sidearm === side;
  const feeds = (g) => stash().some((i) => calibre(i) === WEAPONS[g.id].calibre);
  for (const slot of ['backpack', 'body', 'helmet', ...EQUIP_SLOTS.filter((s) => !WEAPON_SLOTS.includes(s) && !['backpack', 'body', 'helmet'].includes(s))]) await wear(slot, by((it) => fitsSlot(slot, it)));
  for (const [slot, side] of [['primary', false], ['sidearm', true]]) if (!equip()[slot]) { const guns = by(isGun(side)); await wear(slot, [...guns.filter(feeds), ...guns.filter((g) => !feeds(g))]); }

  const guns = WEAPON_SLOTS.map((s) => equip()[s]).filter(Boolean), calibres = new Set(guns.map((g) => WEAPONS[g.id].calibre));
  // Loaded spares first. An empty one still beats none: it can be filled by hand. But "All" does not mean every empty one you own.
  for (const gun of guns) if (gun.magazine) {
    let short = rules.mags - bag().filter((i) => fitsMag(gun, i)).length;
    for (const it of stash().filter((i) => fitsMag(gun, i)).sort((a, b) => (b.mag || 0) - (a.mag || 0))) { if (short <= 0 || !it.mag && rules.mags === 99 && bag().some((i) => fitsMag(gun, i))) break; if (!(await ask('quick', { uid: it.uid })).err) short--; }
  }
  // A stack for every gun before anybody gets a second one: what it is loaded with, or else anything it can fire.
  let room = rules.ammo - bag().filter((i) => calibres.has(calibre(i))).length;
  const has = new Set(bag().map(calibre)), queues = [...calibres].filter((c) => !has.has(c)).map((c) => {
    const own = new Set(guns.filter((g) => WEAPONS[g.id].calibre === c).map((g) => g.ammoId)); return stash().filter((i) => calibre(i) === c).sort((a, b) => own.has(b.id) - own.has(a.id) || b.n - a.n);
  });
  while (room > 0 && queues.some((q) => q.length)) for (const q of queues) if (room > 0 && q.length && !(await ask('quick', { uid: q.shift().uid })).err) room--;
  // Something with no room is passed over for the next one that might have it.
  for (const need of kitNeeds(mine(), rules, squad)) {
    let left = need.n;
    for (const uid of need.uids) { if (!left) break; if (stash().some((i) => i.uid === uid) && !(await ask('quick', { uid })).err) left--; }
  }
}
