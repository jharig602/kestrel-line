import { h } from './dom.js';
import { glyph } from './kitGuide.js';

// Display order only. Never reorder saved equipment or the wire format.
export const SLOT_NAME = Object.freeze({
  primary:'Primary', secondary:'Secondary', sidearm:'Sidearm',
  helmet:'Helmet', body:'Armor', backpack:'Backpack',
  ears:'Ears', eyes:'Eyes', face:'Face',
  hands:'Hands', feet:'Feet'
});
const rows = [
  ['primary','secondary','sidearm'],
  ['helmet','body','backpack'],
  ['ears','eyes','face'],
  ['hands','feet']
];

// Explicit positions keep the grid stable when search hides unrevealed items.
// Leave data-slot to the inventory drop handler. Read-only slots aren't targets.
export function equipmentGrid(className, render) {
  const grid=h('div.equipment-grid.'+className, {role:'group','aria-label':'Equipment'});
  rows.forEach((row,y)=>{
    const span=6/row.length;
    row.forEach((slot,x)=>{
      const label=SLOT_NAME[slot];
      const cell=render(slot,label) || h('div.kit-cell.vacant',{'aria-label':label+' · Empty'},
        h('small',{},label),emptyGear(slot));
      cell.dataset.gear=slot;
      cell.style.gridArea=(y+1)+' / '+(1+x*span)+' / span 1 / span '+span;
      grid.append(cell);
    });
  });
  return grid;
}

export function emptyGear(slot) {
  return h('i.symbol.empty-gear',{'aria-hidden':'true',style:glyph(slot)});
}
