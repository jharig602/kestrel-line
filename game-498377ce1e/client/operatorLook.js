// Keep inspection, practice and kit-change previews consistent with the
// appearance packet for the deployed role. Never alter simulation teams.
import { TEAM } from '../shared/sim/actor.js';
import { visibleWear } from '../shared/items/lineSupply.js';
import { magShape } from '../shared/items/registry.js';
import { wornLook } from '../shared/data/clothing.js';

export function operatorLook(id, role, profile, equip, held) {
  const scav = role === 'scav';
  return [
    id, 'player', held?.id ?? null, equip.helmet?.id ?? null, equip.body?.id ?? null,
    equip.backpack?.id ?? null, null, scav ? TEAM.SCAVENGER : TEAM.CONTRACTOR,
    Object.values(held?.mods ?? {}).filter(Boolean).map(part => part.id),
    0, scav ? null : wornLook(profile), magShape(held), visibleWear(equip)
  ];
}
