/**
 * What somebody still needs, and for what: jobs they are on that want a thing handed over, and the next upgrade of everything
 * in the Bivouac. This is the mark on a thing, in a raid and out of one.
 */
import { everyItem } from '../items/inventory.js';
import { STREAMERS } from '../items/streamers.js';
import { QUESTS, SCAV_QUESTS, GUESTS, quest } from './quests.js';
import { STATIONS } from './traders.js';

/** Every need there is, by item: [{ kind: 'job' | 'build', name, n }]. Jobs come first: they are fussier. */
export function needsOf(p) {
  const out = new Map(), add = (id, need) => { if (need.n > 0) out.set(id, [...(out.get(id) || []), need]); };
  for (const [jobs, all] of [[p.quests, QUESTS], [p.scav.quests, SCAV_QUESTS]]) for (const q of all) {
    const st = jobs[q.id];
    if (st?.s === 'active' && q.id !== GUESTS) q.goals.forEach((g, i) => { if (g.do === 'give') add(g.item, { kind: 'job', name: q.name, n: (g.n || 1) - st.g[i] }); });
  }
  // A keepsake is wanted long before its job is offered.
  const shelf = p.scav.quests[GUESTS];
  if (shelf?.s !== 'done') STREAMERS.forEach(([id], i) => add(id, { kind: 'job', name: quest(GUESTS).name, n: shelf?.g[i] ? 0 : 1 }));
  for (const s of STATIONS) for (const [id, n] of Object.entries(s.cost[p.stations[s.id] || 0]?.[1] || {})) add(id, { kind: 'build', name: s.name, n });
  return out;
}

/**
 * Asks of a thing what it is wanted for: [{ kind, name, n, have }], empty if nothing. `inv` is what is carried now, which in a raid
 * the profile does not know. Something you own is marked as long as the need is there, so it is not sold by mistake. Something you
 * do not own is marked only while you are short of it, and a job never wants what was not found in a raid.
 */
export function wanted(p, inv = p.inv) {
  const needs = needsOf(p), have = new Map(), mine = new Set();
  for (const own of inv === p.inv ? [{ inv, stash: p.stash }] : [{ inv, stash: p.stash }, { inv: p.inv }]) for (const it of everyItem(own)) {
    if (!needs.has(it.id) || mine.has(it.uid)) continue;
    mine.add(it.uid); const h = have.get(it.id) || { all: 0, found: 0 }, n = it.n || 1;
    h.all += n; if (it.fir) h.found += n; have.set(it.id, h);
  }
  return (it) => {
    const list = needs.get(it.id), own = mine.has(it.uid); if (!list) return [];
    let { all, found } = have.get(it.id) || { all: 0, found: 0 };
    return list.map((need) => {
      const got = Math.min(need.n, need.kind === 'job' ? found : all);
      all -= got; found = need.kind === 'job' ? found - got : Math.min(found, all);
      return { ...need, have: got };
    }).filter((need) => (own || need.have < need.n) && (need.kind === 'build' || it.fir));
  };
}
export const needText = (w) => `${w.kind === 'job' ? w.name : `${w.name} upgrade`}: ${w.have} of ${w.n}`;
