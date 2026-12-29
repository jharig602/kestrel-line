import { treatmentSearch } from './treatment.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';
import { itemDef, fitsMag, fitsPart } from '../../shared/items/registry.js';
import { weapon } from '../../shared/items/weapons.js';
import { AMMO } from '../../shared/items/ammo.js';

// Drawings use the same view box for a socket, an empty slot and a toolbar.
const lines = {
  eyes:'M3 8H29L26 17H18L16 14L14 17H6Z',
  face:'M6 6L16 10L26 6V15L16 21L6 15Z',
  ears:'M5 14V9Q16 -3 27 9V14M4 11H9V19H4ZM23 11H28V19H23Z',
  hands:'M9 19L4 11L10 13V4H22V15L19 20Z',
  feet:'M7 4H16V12L26 15V19H7Z',
  optic:'M4 9h5l3-3h9l5 3h4v7h-5l-4 2H10l-2-2H4ZM9 9v7m14-8v9M12 18v3h10v-3M16 6V3h4v3',
  muzzle:'M3 8h6V6h19l2 2v9l-2 2H9v-2H3ZM9 8v9m4-8v7m4-7v7m4-7v7m6-10v13',
  laser:'M3 8h14l3 3v6H3ZM7 8V5h7v3m6 6h5m3 0h2M6 12h5',
  light:'M2 10h15l6-4h6v14h-6l-6-4H2Zm5 0v6m9-6v6m8-10v14M10 10V6h5v4',
  grip:'M5 4h22v4H5ZM11 8h11l-4 13H8Zm1 4h6m-7 4h6',
  stock:'M3 4h16l5 4h6v5H18L7 21H3ZM7 4v17m2-12h9l-9 6Z',
  primary:'M2 8h7l3 2h10v2h8m-8 0v2H12l-2 5H8l1-6-7 3ZM13 8h5m-2 6 2 5h-3l-1-5',
  sidearm:'M5 6h22v5H16l-2 4h-4l-2 5H3l4-9H5Zm5 9 1-4h5m5-5v5',
  body:'M9 3h4l1 4h4l1-4h4l-1 6 3 3v9H7v-9l3-3ZM10 13h12m-12 4h12m-6-4v4',
  backpack:'M12 5V2h8v3M8 7l3-2h10l3 2v14H8ZM8 11h16m-12 3h8v4h-8ZM8 13H5v6h3m16-6h3v6h-3',
  helmet:'M5 14C5 0 26 0 26 14l3 2H14l-2 4H6ZM6 14h11m4-8v6',
  ammo:'M7 20V9l2-5 2 5v11Zm7 0V9l2-5 2 5v11Zm7 0V9l2-5 2 5v11ZM7 11h4m3 0h4m3 0h4',
  mags:'M9 3h12q0 10 5 16l-10 3Q9 15 9 3ZM9 7h12m-7 2 3 8m1-8 3 8',
  parts:'M5 4h8v6H5Zm14 0h8v6h-8ZM5 15h8v6H5Zm14 0h8v6h-8Z',
  builds:'M5 3h18l4 4v14H5ZM10 3v6h11V3M10 21v-8h12v8',
  bench:'M6 19 17 8a6 6 0 0 1 8-5l-4 4 4 4 4-4a6 6 0 0 1-8 8L10 23ZM5 3l5 2 2 4-2 2-4-2ZM11 10l3 3m5 3 6 6',
  inspect:'M18 15l8 7M21 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  settings:'M5 6h7m4 0h11M5 12h14m4 0h4M5 18h4m4 0h14M12 4h4v4h-4Zm7 6h4v4h-4ZM9 16h4v4H9Z'
};
export function glyph(id) {
  const path = lines[id === 'secondary' ? 'primary' : id];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 25"><path d="'+path+'" fill="none" stroke="black" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  return '--symbol:url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}

export function matchesGun(gun, item) {
  const d=itemDef(item.id);
  if (d.type==='mod') return fitsPart(gun,item);
  if (d.type==='magazine') return fitsMag(gun,item);
  return d.type==='ammo' && AMMO[d.id].calibre===weapon(gun.id).calibre;
}

export function findText(item) {
  const d=itemDef(item.id), gun=d.gunId || (d.type==='weapon' && d.id);
  return [d.name,d.type,d.type==='med'&&treatmentSearch(d),d.tag,d.slot,d.family,d.map,d.stock,d.kind,d.lineSupply&&d.desc,ARMOUR_ITEMS[d.id] && 'class '+ARMOUR_ITEMS[d.id].class,
    d.grid && d.grid.join('x'),d.type==='mod' && 'attachment',d.eat && 'food',
    gun && weapon(gun).calibre, AMMO[d.id]?.calibre, item.dogtag?.name,
    ...Object.values(item.mods || {}).filter(Boolean).map(m=>itemDef(m.id).name)]
    .filter(Boolean).join(' ').toLowerCase();
}

// Keep the exact inventory objects out of view state.
export function partChanges(base, next) {
  return [['recoil','Recoil'],['loud','Noise'],['zoom','Zoom'],['ads','Aim spread'],['moving','Move spread'],['hip','Hip spread'],['spread','Spread']]
    .filter(([k])=>Math.round(base[k]*100)!==Math.round(next[k]*100))
    .map(([k,label])=>{
      const n=Math.round((next[k]/base[k]-1)*100);
      return {label,better:k==='zoom'?n>0:n<0,value:k==='zoom'?next[k].toFixed(2)+'×':(n>0?'+':'')+n+'%'};
    });
}
