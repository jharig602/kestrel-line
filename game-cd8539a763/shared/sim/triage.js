import { injuries } from './health.js';
import { MED_FOR, usedUp } from './medicine.js';
import { everyItem } from '../items/inventory.js';
import { itemDef } from '../items/registry.js';
import { kindOf } from '../items/body.js';
// Raid priority is separate from Bivouac care. Compare injury type first,
// then body location, then remaining health within a tier.
const TRIAGE = ['heavy-bleed', 'light-bleed', 'wounded', 'blacked', 'fracture'];
// Feet are a separate priority even though kits can treat an entire leg.
const BODY_PRIORITY = { head: 0, neck: 1, thorax: 2, thigh: 3, calf: 3, hand: 4, foot: 5 };
const bodyPriority = (part) => BODY_PRIORITY[kindOf(part)] ?? 6;
export function triage(h) {
  const share = (part) => h.parts[part].hp / h.parts[part].max;
  return injuries(h).sort((a, b) => TRIAGE.indexOf(a.kind) - TRIAGE.indexOf(b.kind)
    || bodyPriority(a.part) - bodyPriority(b.part) || share(a.part) - share(b.part));
}

/** Pick the first treatable injury. An explicitly chosen item limits the search to that item. */
export function autoHeal(p, h = p.actor.health, selected = null) {
  const list = triage(h);
  if (!list.length) return null;
  const meds = new Map();
  for (const it of selected ? [selected] : everyItem({ inv: p.inv })) {
    if (!meds.has(it.id) && itemDef(it.id).fixes && !usedUp(it)) meds.set(it.id, it.uid);
  }
  for (const { kind, part } of list) {
    for (const id of MED_FOR[kind]) {
      if (meds.has(id)) return { uid: meds.get(id), part };
    }
  }
  return null;
}


const needs = {'heavy-bleed':'tourniquet','light-bleed':'bandage',wounded:'medical kit',blacked:'surgery kit',fracture:'splint'};
export function treatmentHint(h, inv) {
  const worst=triage(h)[0];
  if(!worst||!inv)return '';
  const pick=autoHeal({inv},h);
  const ok=pick&&[...everyItem({inv})].find(it=>it.uid===pick.uid);
  return ok&&MED_FOR[worst.kind].includes(ok.id)?'':'Need '+needs[worst.kind];
}
