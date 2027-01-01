/** Buying clothes, and changing into them. What they are is in shared/data/clothing.js. */
import { offered, CLOTHES, DYES, SECURE_CASES, fitSecure, fitPockets, knowsTailor, owns } from '../shared/data/clothing.js';
import { pinBalance } from '../shared/data/honors.js';
import { levelOf } from '../shared/data/traders.js';

const find = (id) => CLOTHES.find((c) => c.id === id) || DYES.find((d) => d.id === id);

/** Pay for one, once. Nothing is put on by paying: you may be saving it for later. */
export function buyClothes(p, id) {
  const upgrade = SECURE_CASES.find(k => k.id === id);
  const c = upgrade || find(id); if (!c || !offered(p,c) || (!c.price && !c.pins)) return 'Odile does not make that';
  if (!knowsTailor(p)) return 'You have not met'; if (owns(p, c)) return 'You have that already';
  if (upgrade && p.inv.secure.w >= c.w && p.inv.secure.h >= c.h) return 'Your case is already this size or larger';
  if (levelOf(p.xp) < (c.level || 1)) return `Odile makes those for level ${c.level}`;
  if (c.pins && pinBalance(p.wardrobe) < c.pins) return 'Earn more pins through achievements';
  if (p.money < c.price) return 'Not enough money';
  if (c.requires && !p.wardrobe.owned.includes(c.requires)) return c.requires==='secure-postmaster'?'Earn the Postmaster Case first':'Buy the Courier Case first';
  p.money -= c.price || 0;
  p.wardrobe.owned.push(c.id);
  if (upgrade) fitSecure(p);
  return null;
}
/** Put it on. For a dye, `on` is what to dye with it. */
export function wearClothes(p, id, on) {
  const c = find(id); if (!c || !offered(p,c)) return 'Odile does not make that'; if (!owns(p, c)) return 'That is not yours yet';
  if (!c.slot) { if (on !== 'coat' && on !== 'legs') return 'Dye what?'; p.wardrobe.dye[on] = c.id; return null; }
  const was = p.wardrobe.on[c.slot]; p.wardrobe.on[c.slot] = c.id;
  if (c.slot === 'legs' && !fitPockets(p)) { p.wardrobe.on.legs = was; return 'Those have smaller pockets. Empty yours first'; }
  return null;
}
