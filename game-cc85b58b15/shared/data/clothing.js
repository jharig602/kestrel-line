import { prizes } from './dispatch.js';
/**
 * Clothes. Bought once and yours for good: they are part of you and not of your kit, so nothing out there can take them,
 * nobody can loot them, and there is nothing to insure. The contractor's only. A scavenger goes in somebody else's coat.
 *
 * `p.wardrobe` = { owned: [ids], on: { legs, coat, feet }, dye: { legs, coat } }.
 */
import { SPECIAL, FINISHES } from './honors.js';
import { QUESTS, STORY } from './quests.js';
import { canPlace, findSpot, makeInvGrid } from '../items/inventory.js';

/** The tailor. Not one of the handlers: buys nothing, has no jobs, and nobody has to be spent money with first. */
export const TAILOR = {
  id: 'odile', name: 'Odile', was: 'Theatre seamstress', colour: '#a07ab0', tailor: true,
  line: 'I dressed kings, once. Cardboard ones. Stand still, and stop putting grenades in that pocket.',
  meet: { by: 'vessel', says: 'Your trousers offend me. Go and see Odile, who sewed for the opera before there was no opera. What Odile makes stays made. You will die in it and still be wearing it the next morning.' },
};
export const knowsTailor = (p) => p.wardrobe?.owned.some(id => !id.startsWith('secure-')) || QUESTS.some((q) => p.quests[q.id]?.s === 'done');

// Permanently expand the existing grid in place so item positions survive a purchase.
export const SECURE_CASES = [
  { id:'secure-courier', name:'Courier Case', w:3, h:2, level:4, price:120000 },
  { id:'secure-vault', name:'Vault Case', w:3, h:3, level:10, price:420000, requires:'secure-courier' },
  { id:'secure-archive', name:'Archive Extension', w:4, h:4, level:22, price:1750000, requires:'secure-postmaster' },
];
// A story reward, deliberately outside Odile's purchasable catalog.
export const POSTMASTER = { id:'secure-postmaster', name:'Postmaster Case', w:4, h:3 };
export function storyComplete(p) {
  return STORY.every(q => p.quests?.[q.id]?.s === 'done');
}
// Stored IDs only. Never copy a grid, its contents, or the previous character.
export function inheritableCases(p) {
  const owned = Array.isArray(p.wardrobe?.owned) ? p.wardrobe.owned : [];
  return [...SECURE_CASES, POSTMASTER].filter(c => owned.includes(c.id) || (c === POSTMASTER && storyComplete(p))).map(c => c.id);
}
export function fitSecure(p) {
  const grid = p.inv.secure;
  if (storyComplete(p) && !p.wardrobe.owned.includes(POSTMASTER.id)) p.wardrobe.owned.push(POSTMASTER.id);
  for (const c of [...SECURE_CASES, POSTMASTER]) if (p.wardrobe.owned.includes(c.id)) {
    grid.w = Math.max(grid.w, c.w);
    grid.h = Math.max(grid.h, c.h);
  }
}

export const WEAR_SLOTS = [['legs', 'Trousers'], ['coat', 'Jacket'], ['feet', 'Boots']];
/** `pockets` is the size of them. The rest are multipliers, except `carry`, in kg. Everybody starts with the first of each. */
export const CLOTHES = [
  { id: 'legs-issue', slot: 'legs', name: 'Issue Trousers', text: '8 pockets', pockets: [4, 2] },
  { id: 'legs-carpenter', slot: 'legs', name: 'Carpenter Trousers', text: '10 pockets', pockets: [5, 2], level: 2, price: 38000 },
  { id: 'legs-cargo', slot: 'legs', name: 'Cargo Trousers', text: '15 pockets', pockets: [5, 3], level: 6, price: 165000 },
  { id: 'legs-freight', slot: 'legs', name: 'Freight Trousers', text: '18 pockets', pockets: [6, 3], level: 11, price: 480000 },
  { id: 'coat-issue', slot: 'coat', name: 'Issue Jacket', text: 'Keeps the wind out, mostly' },
  { id: 'coat-parka', slot: 'coat', name: 'Lined Parka', text: '52% less cold exposure · food and water drain 15% slower', thrift: 0.85, level: 2, price: 45000 },
  { id: 'coat-smock', slot: 'coat', name: 'Medic Smock', text: 'Healing 8% quicker', heal: 0.92, level: 4, price: 90000 },
  { id: 'coat-rigger', slot: 'coat', name: 'Rigger Jacket', text: 'Carry 3 kg more before it tires you', carry: 3, level: 5, price: 130000 },
  { id: 'feet-issue', slot: 'feet', name: 'Issue Boots', text: 'Two of them' },
  { id: 'feet-felt', slot: 'feet', name: 'Felt Overboots', text: 'Your steps carry 12% less far', quiet: 0.88, level: 3, price: 75000 },
  { id:'coat-ranger',slot:'coat',name:'Fire Watch Anorak',text:'Carry 2 kg more',carry:2,level:4,price:96000 },
  { id:'legs-logger',slot:'legs',name:'Logger Chaps',text:'12 pockets',pockets:[4,3],level:4,price:82500 },
  { id:'feet-marsh',slot:'feet',name:'Bog Boots',text:'Steps carry 7% less far',quiet:.93,level:2,price:44900 },
  { id:'coat-ferry',slot:'coat',name:'Ferry Oilskin',text:'Food and water drain 8% slower, carry 1 kg more',thrift:.92,carry:1,level:3,price:72000 },
  { id:'coat-mill',slot:'coat',name:'Millwright Coat',text:'Harness and first aid pocket · +2 kg, heal 5% faster',carry:2,heal:.95,level:7,price:228000 },
  { id:'legs-ferry',slot:'legs',name:'Lock Keeper Waders',text:'12 pockets, wide cut',pockets:[6,2],level:4,price:86500 },
  { id:'legs-mill',slot:'legs',name:'Millwright Overalls',text:'16 pockets, square cut',pockets:[4,4],level:8,price:248000 },
  { id:'feet-ferry',slot:'feet',name:'Deck Shoes',text:'Steps carry 5% less far, 3% less stamina drain',quiet:.95,stamina:.97,level:3,price:65000 },
  { id:'feet-mill',slot:'feet',name:'Foundry Boots',text:'Carry 1 kg more',carry:1,level:5,price:107000 },
  { id: 'feet-mountain', slot: 'feet', name: 'Mountain Boots', text: 'Light tread · 8% less stamina drain', stamina: 0.92, level: 4, price: 95000 },
  ...SPECIAL,
];
/** Nothing but a colour. Drab, all of them: bright is what the locals wear, and that has to go on meaning something. */
export const DYES = [
  { id: 'dye-issue', name: 'Issue green', colour: null }, ...[['silt','River silt','#796959'],['reed','Dry reeds','#918760'],['teal','Deep teal','#345354'],['cedar','Cedar','#535042'],['lichen','Lichen','#717b62'],['moss', 'Moss', '#5f6b46'], ['sand', 'Sand', '#8a7d5c'], ['slate', 'Slate', '#6a6f70'], ['snow', 'Snow', '#aeb5b3'],
    ['night', 'Night blue', '#35425a'], ['coal', 'Coal', '#34373b'], ['rust', 'Rust', '#74493a'], ['plum', 'Plum', '#56404f']].map(([id, name, colour]) => ({ id: `dye-${id}`, name, colour, price: 9000 })),
  ...FINISHES, ...prizes,
  ...[['talon','Talon splinter','#596775',3],['reedbank','Gate reeds','#626d66',7],['meridian','Meridian frost','#87919a',12]]
    .map(([pattern,name,colour,level])=>({id:'dye-'+pattern,pattern,name,colour,level,price:9000,faction:'hawk'})),
];
const DYED = { coat: '#4a665d', legs: '#3a4d46' };

export const garment = (id) => CLOTHES.find((c) => c.id === id);
const issue = (slot) => CLOTHES.find((c) => c.slot === slot);
export const newWardrobe = () => ({ medals: [], owned: [], on: { legs: 'legs-issue', coat: 'coat-issue', feet: 'feet-issue' }, dye: { legs: 'dye-issue', coat: 'dye-issue' } });
/** Whatever was in the save, made whole. Things this version has not heard of stay owned, for one that has. */
export function mendWardrobe(w) {
  const n = newWardrobe(); if (!w || typeof w !== 'object') return n;
  if (Array.isArray(w.medals)) n.medals = [...new Set(w.medals.filter(id=>typeof id==='string'))];
  n.owned = [...new Set((Array.isArray(w.owned) ? w.owned : []).filter((x) => typeof x === 'string'))];
  for (const [slot] of WEAR_SLOTS) { const c = garment(w.on?.[slot]); if (c?.slot === slot && owns({ wardrobe: n }, c)) n.on[slot] = c.id; }
  for (const k of ['legs', 'coat']) { const d = DYES.find((q) => q.id === w.dye?.[k]); if (d && owns({ wardrobe: n }, d)) n.dye[k] = d.id; }
  return n;
}
export const owns = (p, thing) => thing.id.endsWith('-issue') || p.wardrobe.owned.includes(thing.id);
export const wearing = (p) => WEAR_SLOTS.map(([slot]) => garment(p.wardrobe.on[slot]) || issue(slot));

/** What it all does, as plain multipliers. */
export function wornPerks(p) {
  const out = { heal: 1, stamina: 1, quiet: 1, thrift: 1, carry: 0 };
  for (const c of wearing(p)) { for (const k of ['heal', 'stamina', 'quiet', 'thrift']) out[k] *= c[k] || 1; out.carry += c.carry || 0; }
  return out;
}
export const hawkIssue={coat:'#506174',legs:'#394a5b'};
export const isHawk=p=>p?.faction==='hawk';
export const offered=(p,c)=>!c.faction||isHawk(p);
// The original five fields remain intact for Vipers and dyed gear. No
// faction is inferred from colour, which a player is free to change.
export function wornLook(p){
  const hawk=isHawk(p),w=p?.wardrobe||(hawk&&newWardrobe());
  if(!w)return null;
  const dyes=['coat','legs'].map(k=>DYES.find(d=>d.id===w.dye[k]&&offered(p,d)));
  const issue=hawk?hawkIssue:DYED;
  const look=[dyes[0]?.colour||issue.coat,dyes[1]?.colour||issue.legs,w.on.coat,w.on.legs,w.on.feet];
  if(hawk)look.push('hawk',...dyes.map(d=>d?.pattern||null));
  return look;
}

/** The pockets, at the size of the trousers. False, and nothing changed, when what is in them would not go. */
export function fitPockets(p) {
  const [w, h] = garment(p.wardrobe.on.legs).pockets, was = p.inv.pockets; if (was.w === w && was.h === h) return true;
  const now = makeInvGrid(w, h), loose = [];
  for (const e of was.items) if (canPlace(now, e.item, e.x, e.y, e.r)) now.items.push(e); else loose.push(e.item);
  for (const item of loose) { const at = findSpot(now, item); if (!at) return false; now.items.push({ item, ...at }); }
  p.inv.pockets = now; return true;
}
