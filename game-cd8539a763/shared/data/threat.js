/** Who is waiting on each map, in one place, so that what the menu says and what the raid does cannot differ. */
import { RAID } from '../tuning.js';
import { makeRng } from '../core/rng.js';

export const BOSSES = { registrar: 'The Registrar', concierge: 'The Concierge', warden: 'The Tunnel Warden',
  switcher:'The Switchman', reed:'Reed Vale', flint:'Flint Vale', forester:'The Forester', assay:'The Assayer', echo:'Echo', provost:'The Provost', floorwalker:'The Floorwalker', motorman:'The Motorman' };

// Keep story targets on their quest maps. The other five crews travel
// clockwise every three real days. Freeze the selection at raid creation.
const circuit=['freight','mill','blackpine','quarry','relay'];
const crews=[['switcher'],['forester'],['echo'],['assay'],['reed','flint']];
export const tourDays=3*86400000;
// Invert the patrol schedule for the checklist without building eight maps.
export function bossLocation(id,now=Date.now()){
  const i=crews.findIndex(ids=>ids.includes(id));
  if(i<0)return {registrar:'checkpoint',concierge:'resort',warden:'tunnels',provost:'garrison',motorman:'tram',floorwalker:'mall'}[id];
  return circuit[(i+Math.floor(now/tourDays))%circuit.length];
}
export function patrol(def,now=Date.now()){
  const i=circuit.indexOf(def.id);
  if(i<0) return def.posts;
  const ids=crews[(i+5-Math.floor(now/tourDays)%5)%5];
  return def.posts.map((post,j)=>({...post,role:j<ids.length?'boss':'guard',id:ids[j]}))
    .filter(post=>ids.length===1 || post.role==='boss');
}

/** How much slower and wilder everybody is about a player here. */
export const mercyOn = (map) => (RAID.MERCY[map.danger] || 1) * (RAID.THREAT[map.id] || RAID.THREAT.else)[2];

// Scale by crossing distance. Eight additional four-person teams is the
// simulation ceiling even when the district has a million open tiles.
export function extraSections(map){
  const area=map.contour?.area??map.w*map.h;
  return area>64000?Math.min(8,Math.ceil((Math.sqrt(area)-250)/125)):0;
}

/** How many contractors this one raid has: anything in the range, and the same again for the same seed. */
export function headcount(def, seed) {
  const [least, most] = threat(def).contractors; return makeRng(seed ^ 0x2c1b3c6d).int(least, most);
}

/** { contractors: [least, most], guards, boss: name or null, chance: of the boss and those guards being in } for a map. */
export function threat(def,now=Date.now()) {
  const [contractors, chance] = RAID.THREAT[def.id] || RAID.THREAT.else, posts=patrol(def,now), bosses=posts.filter(p=>p.role==='boss').map(p=>BOSSES[p.id]);
  return { contractors:contractors.map(n=>n+4*extraSections(def)), posts, guards: Math.max(posts.filter((p) => p.role === 'guard').length, posts.length ? (RAID.GUARDS[def.id] || 0) - 2 * Math.max(0, bosses.length - 1) : 0), boss: bosses.join(' & ') || null, chance };
}
const often = (c) => (c >= 1 ? '' : c > 0.65 ? ', most raids' : c > 0.45 ? ', every other raid' : ', some raids');
/** The same in words: how many contractors, then whoever else. */
export function threatText(def) {
  const t = threat(def), men = t.guards===1?'1 guard':t.guards ? `${t.guards} guards` : '';
  // The long-raid preview sends the original district to the lobby.
  // Until the scaled terrain is compiled only its minimum is known.
  const minimum=!def.w&&new URLSearchParams(globalThis.location?.search).get('scale')==='long';
  const [least,most]=t.contractors;
  return [`${least===most?least:`${least} to ${most}`}${minimum?'+':''} ${RAID.HAWKS[def.id]===1?'Hawks':'Vipers and Hawks'}`, t.boss ? `${t.boss}${men && ` and ${men}`}${often(t.chance)}` : men ? men + often(t.chance) : 'No boss'];
}
