import { itemDef, hasItem } from '../shared/items/registry.js';
import { everyItem, locate } from '../shared/items/inventory.js';
import { service } from '../shared/items/magazines.js';

// Presets are recipes, never copies of the items. Only the selected weapon
// and loose parts the player owns can participate in a rebuild.
export function build(profile, { uid, slot, op }) {
  if (![0,1,2].includes(slot)) return 'Choose a build slot';
  const current = locate(profile, uid)?.item;
  if (!current || itemDef(current.id).type !== 'weapon') return 'Select a gun';
  const key = current.id + '/' + slot;
  const builds = profile.builds ||= {};
  if (op === 'saveBuild') {
    builds[key] = { mag: current.magazine?.id || null,
      parts: Object.values(current.mods || {}).filter(Boolean).map(m => m.id) };
    return null;
  }
  const saved = builds[key];
  if (!saved || !Array.isArray(saved.parts)) return 'No build saved';
  const ctx = structuredClone({ inv: profile.inv, stash: profile.stash });
  const gun = locate(ctx, uid).item;
  const loose = id => [...everyItem(ctx)].filter(i => i.id === id).sort((a,b) => (b.mag || 0)-(a.mag || 0))[0];
  function apply(op, part) { return service(ctx, { uid, op, part }); }
  for (const id of saved.parts) {
    if (!hasItem(id)) return 'This part is unavailable';
    if (gun.mods[itemDef(id).slot]?.id === id) continue;
    const part = loose(id);
    if (!part) return 'Missing ' + itemDef(id).name;
    const err = apply('fit', part.uid);
    if (err) return err;
  }
  for (const mod of Object.values(gun.mods)) if (mod && !saved.parts.includes(mod.id)) {
    const err = apply('strip', mod.uid);
    if (err) return err;
  }
  if ((gun.magazine?.id || null) !== saved.mag) {
    const spare = saved.mag && loose(saved.mag);
    if (saved.mag && !spare) return 'Missing a matching magazine';
    const err = apply(saved.mag ? 'insert' : 'eject', spare?.uid);
    if (err) return err;
  }
  Object.assign(profile, ctx);
  return null;
}
