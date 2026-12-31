/**
 * What somebody still needs, and for what: jobs they are on that want a thing handed over, and the next upgrade of everything
 * in the Bivouac, less what has been handed in for it. This is the mark on a thing, in a raid and out of one.
 */
import { everyItem } from '../items/inventory.js';
import { QUESTS, SCAV_QUESTS, GUESTS, ENCORE, quest } from './quests.js';
import { PROJECTS, stillNeeds } from './projects.js';

/** Every need there is, by item: [{ kind: 'job' | 'build', name, n }]. Reserve finds for jobs first. */
export function needsOf(p) {
  const out = new Map(), add = (id, need) => { if (need.n > 0) out.set(id, [...(out.get(id) || []), need]); };
  for (const [jobs, all] of [[p.quests, QUESTS], [p.scav.quests, SCAV_QUESTS]]) for (const q of all) {
    const st = jobs[q.id];
    if (st?.s === 'active' && q.id !== GUESTS && q.id !== ENCORE) q.goals.forEach((g, i) => { if (g.do === 'give') add(g.item, { kind: 'job', name: q.name, n: (g.n || 1) - st.g[i] }); });
  }
  // A keepsake is wanted long before its job is offered.
  for (const job of [GUESTS, ENCORE]) {
    const shelf = p.scav.quests[job];
    if (shelf?.s !== 'done') quest(job).goals.forEach((g, i) => add(g.item, { kind: 'job', name: quest(job).name, n: shelf?.g[i] ? 0 : 1 }));
  }
  for (const s of PROJECTS) for (const [id, n] of Object.entries(stillNeeds(p, s))) add(id, { kind: 'build', name: s.name, n });
  return out;
}

/**
 * Asks of a thing what it is wanted for: [{ kind, name, n, have }], empty if nothing. `inv` is what is carried now, which in a raid
 * the profile does not know. Something you own is marked as long as the need is there, so it is not sold by mistake. Something you
 * do not own is marked only while you are short of it, and both jobs and upgrades require finds from a raid.
 */
export function wanted(p, inv = p.inv) {
  const needs = needsOf(p), have = new Map(), mine = new Set();
  for (const own of inv === p.inv ? [{ inv, stash: p.stash }] : [{ inv, stash: p.stash }, { inv: p.inv }]) for (const it of everyItem(own)) {
    if (!it.fir || !needs.has(it.id) || mine.has(it.uid)) continue;
    mine.add(it.uid);
    have.set(it.id, (have.get(it.id) || 0) + (it.n || 1));
  }
  return (it) => {
    const list = needs.get(it.id), own = mine.has(it.uid);
    if (!it.fir || !list) return [];
    let found = have.get(it.id) || 0;
    return list.map((need) => {
      const got = Math.min(need.n, found);
      found -= got;
      return { ...need, have: got };
    }).filter((need) => own || need.have < need.n);
  };
}
export const needText = (w) => `${w.kind === 'job' ? w.name : `${w.name} upgrade`}: ${w.have} of ${w.n}`;
