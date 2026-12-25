/** Quest state. profile.quests[id] = { s: 'active' | 'done', g: [progress per goal] } */

import { QUESTS, quest } from '../shared/data/quests.js';
import { levelOf, knows } from '../shared/data/traders.js';
import { regionOf } from '../shared/items/body.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid, consume } from '../shared/items/inventory.js';

export function available(p, q) {
  return !p.quests[q.id] && knows(p, q.from) && levelOf(p.xp) >= q.level && q.after.every((a) => p.quests[a]?.s === 'done');
}
export function accept(p, id) {
  const q = quest(id);
  if (!q || !available(p, q)) return 'Not available';
  p.quests[id] = { s: 'active', g: q.goals.map(() => 0) };
  return null;
}
const need = (g) => g.n || 1;
export const complete = (p, q) => p.quests[q.id]?.s === 'active' && q.goals.every((g, i) => p.quests[q.id].g[i] >= need(g));

export function handOver(p, id, i) {
  const q = quest(id), st = p.quests[id], g = q && q.goals[i];
  if (!st || st.s !== 'active' || !g || g.do !== 'give') return 'Nothing to hand over';
  const left = need(g) - st.g[i];
  if (left <= 0) return null;
  const n = consume([p.stash, p.inv.pockets, p.inv.bag, p.inv.secure], g.item, left, true);
  if (!n) return 'You have none that were found in a raid';
  st.g[i] += n;
  return null;
}

export function turnIn(p, id) {
  const q = quest(id);
  if (!q || !complete(p, q)) return 'Not finished yet';
  p.quests[id].s = 'done';
  p.money += q.reward.money || 0;
  p.xp += q.reward.xp || 0;
  p.traders[q.from].rep += q.reward.rep || 0;
  const over = [];
  for (const [item, n] of q.reward.items || []) { const it = makeItem(item, { n, mag: 0 }); if (!addToGrid(p.stash, it)) over.push(it); }
  if (over.length) p.returns.push({ at: 0, items: over, from: q.from });
  return null;
}

const partIs = (want, part) => !want || part === want || (!!part && regionOf(part).toLowerCase().endsWith(want));

/**
 * Something happened in a raid. Counted straight away - except reaching a place, which only
 * counts if you get out alive, so it is held until extraction.
 */
export function progress(p, what, info, held) {
  let changed = false;
  for (const q of QUESTS) {
    const st = p.quests[q.id];
    if (!st || st.s !== 'active') continue;
    q.goals.forEach((g, i) => {
      if (g.do !== what || st.g[i] >= need(g) || (g.map && g.map !== info.map)) return;
      if (what === 'kill') {
        const who = info.kind === 'guard' ? 'scav' : info.kind;
        if ((g.who && g.who !== who) || !partIs(g.part, info.part) || (g.far && info.metres < g.far)) return;
        if (g.weapon && WEAPONS[info.weapon]?.calibre !== g.weapon) return;
      }
      if (what === 'visit') { if (g.zone === info.zone) held.push([q.id, i]); return; }
      if (what === 'extract' && g.via && g.via !== info.via) return;
      st.g[i]++;
      changed = true;
    });
  }
  return changed;
}
export function settleHeld(p, held) {
  for (const [id, i] of held) if (p.quests[id]?.s === 'active') p.quests[id].g[i] = need(quest(id).goals[i]);
}
