import { h } from './dom.js';
import { glyph } from './kitGuide.js';

// Display order only. Never reorder saved equipment or the wire format.
export const SLOT_NAME = Object.freeze({
  ears:'Ears', helmet:'Helmet', eyes:'Eyes',
  primary:'Primary', face:'Face', secondary:'Secondary',
  hands:'Hands', body:'Armor', backpack:'Backpack',
  sidearm:'Sidearm', feet:'Feet'
});

// Anatomical landmarks double as named CSS areas. The pack runs down the
// back. Search can hide any slot without moving another into its place.
const areas = [
  'ears    helmet eyes',
  'primary face   secondary',
  'hands   body   backpack',
  'sidearm feet   backpack'
].map(row=>'"'+row+'"').join(' ');

// Leave data-slot to the inventory drop handler. Read-only slots aren't targets.
export function equipmentGrid(className, render) {
  const grid=h('div.equipment-grid.'+className, {role:'group','aria-label':'Equipment'});
  grid.style.gridTemplateAreas=areas;
  for(const [slot,label] of Object.entries(SLOT_NAME)){
    const cell=render(slot,label) || h('div.kit-cell.vacant',{'aria-label':label+' · Empty'},
      h('small',{},label),emptyGear(slot));
    cell.dataset.gear=slot;
    cell.style.gridArea=slot;
    grid.append(cell);
  }
  return grid;
}

// Size the art by the actual gun, even if a pistol occupies a rifle slot.
// Preview zoom, storage footprint and the drop target stay independent.
export function scaleEquippedArt(art,def) {
  if(def.sidearm) art.dataset.size=def.w>2 || def.id.startsWith('shotgun-') ? 'large-sidearm' : 'handgun';
  return art;
}

export function emptyGear(slot) {
  return h('i.symbol.empty-gear',{'aria-hidden':'true',style:glyph(slot)});
}
