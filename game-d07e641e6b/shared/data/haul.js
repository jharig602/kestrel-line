/**
 * What a scavenger brought home and has not decided about yet: `profile.haul`, a list of items. It is in the save, so
 * closing the page loses nothing. The page and the server both work it out with these.
 */
import { SCAVENGER } from '../tuning.js';
import { itemDef, valueOf } from '../items/registry.js';
import { addToGrid, everyItem } from '../items/inventory.js';
import { STREAMERS } from '../items/streamers.js';
import { QUESTS, SCAV_QUESTS, GUESTS, quest } from './quests.js';

/** Maren feeds everybody, so anything is worth something to somebody at the canteen: one rate, whatever it is. */
export const canteenPrice = (it) => Math.round((valueOf(it) + (it.keys || []).reduce((n, k) => n + valueOf(k), 0)) * SCAVENGER.CANTEEN);

const size = (it) => { const d = itemDef(it.id); return d.w * d.h; };
/** The stash with these in it, biggest first, and whatever there was no room for. Changes neither. */
export function packed(stash, items) {
  const g = structuredClone(stash);
  return { stash: g, over: [...items].sort((a, b) => size(b) - size(a)).filter((it) => !addToGrid(g, structuredClone(it))) };
}

/** The job somebody is on that wants this, by name, or null. A keepsake is wanted long before its job is offered. */
export function wantedFor(p, it) {
  if (!it.fir) return null;                     // handed over, only what was found out there counts
  for (const [jobs, all] of [[p.quests, QUESTS], [p.scav.quests, SCAV_QUESTS]]) for (const q of all) {
    const st = jobs[q.id];
    if (st?.s === 'active' && q.goals.some((g, i) => g.do === 'give' && g.item === it.id && st.g[i] < (g.n || 1))) return q.name;
  }
  const i = STREAMERS.findIndex(([id]) => id === it.id), shelf = p.scav.quests[GUESTS];
  if (i < 0 || shelf?.s === 'done' || shelf?.g[i]) return null;
  for (const o of everyItem({ inv: p.inv, stash: p.stash })) if (o.id === it.id && o.fir) return null;
  return quest(GUESTS).name;
}
