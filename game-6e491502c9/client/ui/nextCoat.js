/** What the Roughneck will be lent for the next raid, looked at from the Bivouac: the person, the gear and what is in the pockets. */
import { inspectKit } from './inspectKit.js';
import { itemDef } from '../../shared/items/registry.js';
import { coatOf } from '../../shared/data/sides.js';

export function nextCoat(p, openStudio, close) {
  const { inv, face } = p.coat;
  const gear = Object.entries(inv.equip).filter(([, it]) => it).map(([slot, it]) => ({ slot, id: it.id, mods: itemDef(it.id).type === 'weapon' ? Object.values(it.mods || {}).filter(Boolean).map((m) => m.id) : null, magazine: it.magazine ? it.magazine.id : it.magazine }));
  return inspectKit({ inv, insured: [], name: 'Your next run', side: 'Roughneck', note: `${coatOf(p).name} off the rack. Get out alive and all of it is yours.`, inspection: { role: 'scav', own: true, gear, face } }, openStudio, close);
}
