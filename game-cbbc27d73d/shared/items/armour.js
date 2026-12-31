import { outfit } from '../items/outfit.js';
/**
 * Armour.
 *
 * DATA, plus the small amount of logic that answers "does this thing cover that part".
 *
 * COVERAGE IS THE POINT, NOT CLASS. A class 5 rig that leaves your stomach open is worse
 * against a rifle than a class 4 that does not, because hit location is rolled and the
 * stomach comes up on nearly one shot in six. Every piece here declares exactly which body
 * parts it protects, and nothing infers coverage from the class.
 *
 *   class        1-6, converted to a penetration-equivalent resistance in rules/damage.js
 *   durability   current and maximum. Resistance falls with wear; repairs erode the maximum
 *   covers       the body parts this piece actually protects
 *   weight       kilograms - matters for stamina at M12
 *   bulk         movement speed penalty, 0..1
 */

import { PART, PARTS } from './body.js';
export { PART, PARTS };

/** Where a piece is worn. One piece per slot. */
export const SLOT = { HELMET: 'helmet', BODY: 'body' };

export const ARMOUR_ITEMS = {
  'rig-quay': {id:'rig-quay',name:'Quay Guard Vest',slot:SLOT.BODY,class:3,maxDurability:52,weight:6.55,bulk:.055,covers:[PART.THORAX,PART.STOMACH]},
  'helm-patrol': {id:'helm-patrol',name:'Trail Helmet',slot:SLOT.HELMET,class:2,maxDurability:34,weight:1.12,bulk:.006,covers:[PART.HEAD]},
  // --- body -----------------------------------------------------------------------
  'rig-canvas': {
    id: 'rig-canvas', name: 'Canvas Work Rig', slot: SLOT.BODY,
    class: 1, maxDurability: 30, weight: 2.1, bulk: 0.01,
    covers: [PART.THORAX],
  },
  'rig-scout': {
    id: 'rig-scout', name: 'Scout Carrier', slot: SLOT.BODY,
    class: 3, maxDurability: 45, weight: 5.4, bulk: 0.04,
    covers: [PART.THORAX],
  },
  'rig-linesman': {
    id: 'rig-linesman', name: 'Linesman Vest', slot: SLOT.BODY,
    class: 4, maxDurability: 55, weight: 7.8, bulk: 0.07,
    covers: [PART.THORAX, PART.STOMACH],
  },
  'rig-quartermaster': {
    id: 'rig-quartermaster', name: 'Quartermaster Plate', slot: SLOT.BODY,
    class: 5, maxDurability: 62, weight: 9.6, bulk: 0.10,
    covers: [PART.THORAX, PART.STOMACH, PART.LEFT_SHOULDER, PART.RIGHT_SHOULDER],
  },
  'rig-revetment': {
    id: 'rig-revetment', name: 'Revetment Harness', slot: SLOT.BODY,
    class: 6, maxDurability: 70, weight: 12.4, bulk: 0.16,
    covers: [PART.NECK, PART.THORAX, PART.STOMACH, PART.LEFT_SHOULDER, PART.RIGHT_SHOULDER, PART.LEFT_UPPER_ARM, PART.RIGHT_UPPER_ARM],
  },

  // --- helmets --------------------------------------------------------------------
  'helm-liner': {
    id: 'helm-liner', name: 'Cotton Liner', slot: SLOT.HELMET,
    class: 1, maxDurability: 18, weight: 0.6, bulk: 0,
    covers: [PART.HEAD],
  },
  'helm-signals': {
    id: 'helm-signals', name: 'Signals Helmet', slot: SLOT.HELMET,
    class: 3, maxDurability: 28, weight: 1.4, bulk: 0.01,
    covers: [PART.HEAD],
  },
  'helm-breaker': {
    id: 'helm-breaker', name: 'Breaker Helmet', slot: SLOT.HELMET,
    class: 4, maxDurability: 36, weight: 2.2, bulk: 0.03,
    covers: [PART.HEAD, PART.NECK],
  },
};

for (const gear of outfit) if (gear.protection) ARMOUR_ITEMS[gear.id]=gear.protection;

export function armourItem(id) {
  const a = ARMOUR_ITEMS[id];
  if (!a) throw new Error(`unknown armour: ${id}`);
  return a;
}

export function armourIds() { return Object.keys(ARMOUR_ITEMS); }

/** An instance of a piece, with its own wear. The template is shared; this is not. */
export function wearArmour(id, durabilityFraction = 1) {
  const def = armourItem(id);
  if (!def.class) return {id,slot:def.slot};
  return {
    id: def.id,
    slot: def.slot,
    /** Maximum this INSTANCE can hold. Repairs erode it, so it drifts below the template. */
    maxDurability: def.maxDurability,
    durability: def.maxDurability * durabilityFraction,
  };
}

/**
 * The piece protecting a given body part, or null.
 *
 * Only one layer takes a hit. A broken helmet cannot hide a good neck guard.
 */
export function protectorOf(loadout, part) {
  if (!loadout) return null;
  let best=null, strength=0;
  for (const worn of [loadout.helmet, loadout.body]) {
    if (!(worn?.durability>0 && worn.maxDurability>0)) continue;
    const def=armourItem(worn.id);
    if (!def.covers.includes(part)) continue;
    const score=def.class*Math.sqrt(worn.durability/worn.maxDurability);
    if(score>strength){best=worn;strength=score;}
  }
  return best;
}

/** Total movement penalty from everything worn. */
export function bulkOf(loadout) {
  let bulk = 0;
  if (!loadout) return bulk;
  for (const worn of [loadout.helmet, loadout.body]) {
    if (worn) bulk += armourItem(worn.id).bulk;
  }
  return bulk;
}
