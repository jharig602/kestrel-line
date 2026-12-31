/**
 * What the pause menu says about the raid. Only what the page has been told already: your own body and bag, your squad, the exits
 * you were given and your jobs. Nothing about anybody you have not seen.
 */
import { exitBand, exitDistance } from './exfil.js';
import { everyItem, carriedValue } from '../../shared/items/inventory.js';

/** One line for each job with something to do on this map: what is next, and how many of its steps are behind you. */
export function jobsHere(rows) {
  const by = new Map();
  for (const t of rows) if (t.kind === 'quest') by.set(t.group, [...(by.get(t.group) || []), t]);
  return [...by.values()].map((steps) => {
    const next = steps.find((t) => t.next) || steps[0], real = steps.filter((t) => !t.summary);
    // Done as far as this map goes. What is left is to get out, or to hand it in.
    const met = !!next.summary;
    return { name: next.name, story: !!next.story, side: next.side, starred: !!next.starred, met, text: next.text, count: met ? '' : next.count || '',
      done: real.filter((t) => t.done || t.held).length, of: real.length };
  }).sort((a, b) => Number(a.met) - Number(b.met) || Number(b.starred) - Number(a.starred) || Number(b.story) - Number(a.story));
}

/** What giving up costs. Insured is a part of what is lost, not something on top of it. */
export function atRisk(inv, insured = []) {
  if (!inv) return null;
  const left = [...everyItem({ inv: { ...inv, secure: null } })], paid = new Set(insured);
  return { lost: left.length, worth: Math.round(carriedValue(inv, true)), insured: left.filter((it) => paid.has(it.uid)).length, safe: inv.secure?.items.length || 0 };
}

/** Open ones first, the nearest of them at the top. One on another storey says so. */
export function waysOut(exits, me, basement) {
  const height = (z) => (z === basement ? -1 : z);
  return exits.map((e) => ({ name: e.name, blocked: e.blocked || '', cost: e.cost || 0, pinned: !!e.pinned, metres: exitBand(exitDistance(me,e)),
    way: Math.atan2(e.y - me.y, e.x - me.x) * 180 / Math.PI + 90, floor: Math.sign(height(e.z) - height(me.z)) }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || Number(!!a.blocked) - Number(!!b.blocked) || a.metres - b.metres);
}
