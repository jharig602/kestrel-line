import { supply } from '../items/lineSupply.js';
/**
 * What medicine does. The raid (server/raid.js) and the Bivouac (server/care.js) both come here, so a tin is
 * worth the same in a ditch and at home. How long it takes, and who may do it, is up to them.
 */
import { ACTION } from '../tuning.js';
import { PARTS, sameRegion } from '../items/body.js';
import { injuries, BLEED } from './health.js';

/** What to see to first. */
export const URGENCY = ['heavy-bleed', 'light-bleed', 'fracture', 'wounded', 'blacked'];
/** What the heal key reaches for, in order: whatever is made for the job, then the smallest kit that will do. */
const KITS = ['med-tin', 'med-cadet', 'med-pouch', 'med-field', 'med-case', 'med-satchel'];
export const MED_FOR = {
  'heavy-bleed': ['med-tourniquet', 'med-field', 'med-case', 'med-satchel'],
  'light-bleed': ['med-bandage', 'med-dressings', ...KITS, 'med-tourniquet'],
  fracture: ['med-splint', 'med-satchel', 'med-survival'],
  blacked: ['med-mend', 'med-surgery', 'med-survival'],
  wounded: KITS,
};

// Include each new treatment in quick heal without changing injury order.
// Prefer dedicated supplies to multi-purpose health pools.
for(const [kind,choices] of Object.entries(MED_FOR)){
  const options=supply.filter(d=>d.type==='med' && (kind==='wounded'?d.pool:d.fixes?.includes(kind)))
    .sort((a,b)=>(a.pool||0)-(b.pool||0)||a.price-b.price);
  const split=choices.findIndex(id=>KITS.includes(id));
  choices.splice(split===-1?choices.length:split,0,...options.filter(d=>!d.pool).map(d=>d.id));
  choices.push(...options.filter(d=>d.pool).map(d=>d.id));
}

/** Can this item do anything for this part? Returns the injury it would treat. */
export function treats(def, h, part) {
  const wrong = injuries(h).filter((i) => i.part === part).map((i) => i.kind);
  const fix = URGENCY.find((k) => wrong.includes(k) && def.fixes && def.fixes.includes(k));
  if (fix) return fix;
  return def.pool && wrong.includes('wounded') ? 'wounded' : null;
}

/** The part that needs this item most, or null. */
export function neediest(def, h) {
  const share = (q) => h.parts[q].hp / h.parts[q].max;
  return PARTS.map((q) => [q, treats(def, h, q)]).filter(([, k]) => k)
    .sort(([a, i], [b, j]) => URGENCY.indexOf(i) - URGENCY.indexOf(j) || share(a) - share(b))[0]?.[0] || null;
}

/** Putting a ruined limb back together is not something you can do on the move. */
export const holdsStill = (def, h, part) => !!def.fixes?.includes('blacked') && sameRegion(part).some((k) => h.parts[k].blacked);

/**
 * Use `it` once on `part`. Changes the body and what is left of the item. Returns the health put back, or
 * null if there was nothing for it to do. `share` is how well you take to it: less when you are starving.
 */
export function applyMed(def, it, h, part, share = 1) {
  if (!treats(def, h, part)) return null;
  // Hands work on a limb, not on a square inch of it: a tourniquet, a surgeon and a tin all
  // do the whole arm. A dressing or a splint does the one place you put it.
  const reach = def.wide ? sameRegion(part) : [part], spend = (n) => { if (def.pool) it.left -= n; }, can = () => !def.pool || it.left > 0;
  let healed = 0;
  for (const k of reach) {
    const q = h.parts[k];
    if (q.bleed !== BLEED.NONE && can() && (def.fixes.includes('heavy-bleed') || def.fixes.includes('light-bleed') && q.bleed === BLEED.LIGHT)) { q.bleed = BLEED.NONE; spend(ACTION.BLEED_COST); }
    if (q.fractured && can() && def.fixes.includes('fracture')) { q.fractured = false; spend(ACTION.SPLINT_COST); }
    if (q.blacked && def.fixes.includes('blacked')) { q.blacked = false; q.max = Math.max(4, Math.round(q.max * (def.keep ?? 1))); q.hp = 1; }
  }
  if (def.pool) {
    let each = def.each * share;
    for (const k of reach) {
      const q = h.parts[k];
      if (q.blacked) continue;
      const hp = Math.min(q.max - q.hp, Math.max(0, it.left), each);
      q.hp += hp; each -= hp; it.left -= hp; healed += hp;
    }
  } else it.left--;
  return healed;
}
/** Nothing worth keeping in it. */
export const usedUp = (it) => it.left <= 0.5;
