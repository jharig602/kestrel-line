/** Whoever sleeps in the Bunk Room, as the save has them. Apart from crew.js because every save goes through it. */
import { CREW } from '../shared/tuning.js';
import { seats } from '../shared/data/crew.js';

const count = (x) => (Number.isFinite(x) && x > 0 ? Math.min(9, Math.floor(x)) : 0);
/** Any save's list, made good: a person for every bunk, always the same ones for the same save. */
export function mendCrew(p, scav=false) {
  const roster=scav?p.scav?.crew:p.crew;
  const names=scav?['Rill','Spoke','Marten','Nettle','Tern','Briar','Tallow','Plover','Sedge','Bramble','Mica','Finchley','Thimble']:CREW.NAMES;
  const old = Array.isArray(roster) ? roster.filter((q) => q && typeof q.name === 'string' && q.name) : [], seed = parseInt(String(p.id).slice(0, 7), 16) || 1;
  const list = old.slice(0, CREW.SEATS.at(-1)).map((q) => ({ name: q.name.slice(0, 18), face: count(q.face) === q.face ? q.face : Number(q.face) >>> 0, out: count(q.out), ...(q.stay ? { stay: true } : {}) }));
  for (let k = 0; list.length < seats(p.stations); k++) {
    const name = names[(seed + k * 5) % names.length]; if (list.some((q) => q.name === name)) continue;
    list.push({ name, face: Math.imul(seed + k * 977 + (scav?397:0), 2654435761) >>> 0, out: 0 });
  }
  return list;
}
