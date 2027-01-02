import {taskBatch} from '../shared/data/taskBatch.js';
/**
 * Quest state. quests[id] = { s: 'active' | 'done', g: [progress per goal] }, on the profile for a contractor's jobs
 * and in its `scav` for a scavenger's. A job is only ever moved along by the side it belongs to.
 */

import { FINDS } from '../shared/data/fieldwork.js';
import { MAREN, questsFor, quest } from '../shared/data/quests.js';
import { levelOf, knows } from '../shared/data/traders.js';
import { fitSecure } from '../shared/data/clothing.js';
import { whose } from '../shared/data/sides.js';
import { regionOf } from '../shared/items/body.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { deliveryGrids, addToGrid, consume, everyItem } from '../shared/items/inventory.js';

/** Whoever does this job: the part of the profile with its level and its progress. */
const doer = (p, q) => whose(p, q.side);
export function available(p, q) {
  const w = doer(p, q);
  return !w.quests[q.id] && (q.side === 'scav' || knows(p, q.from)) && levelOf(w.xp) >= q.level && q.after.every((a) => w.quests[a]?.s === 'done');
}
export function accept(p, id) {
  const q = quest(id);
  if (!q || !available(p, q)) return 'Not available';
  doer(p, q).quests[id] = { s: 'active', g: q.goals.map(() => 0) };
  return null;
}
const need = (g) => g.n || 1;
export const complete = (p, q) => { const st = doer(p, q).quests[q.id]; return st?.s === 'active' && q.goals.every((g, i) => st.g[i] >= need(g)); };

/** Only outstanding evidence objectives on the deploying side get a personal slot. */
export function evidenceNeeded(p, side) {
  const jobs = whose(p, side).quests, ids = new Set();
  for (const q of questsFor(side)) {
    const st = jobs[q.id];
    if (st?.s !== 'active') continue;
    q.goals.forEach((g, i) => {
      if (g.do !== 'give' || (st.g[i] || 0) >= need(g) || !itemDef(g.item).evidence) return;
      ids.add(g.item); const f = FINDS.find((q) => q.id === g.item); if (f?.lock) ids.add(f.lock);
    });
  }
  return ids;
}

const FIELD = new Set(['plant', 'hold', 'use', 'signal', 'spy', 'ambush', 'hunt']);
/** The kinds of event that would do for a job they are on: [[kind, kind], ...]. */
export const eventsWanted = (p, side, mapId) => questsFor(side).flatMap((q) => whose(p, side).quests[q.id]?.s === 'active' ? q.goals.filter((g, i) => g.do === 'event' && !whose(p, side).quests[q.id].g[i] && (!g.map || g.map === mapId)).map((g) => g.kinds) : []);
/** What is still to be done on this map that server/errands.js looks after. */
export function fieldTasks(p, side, mapId) {
  const jobs = whose(p, side).quests;
  return questsFor(side).filter((q) => jobs[q.id]?.s === 'active').flatMap((q) => q.goals.map((g, i) => ({ ...g, q: q.id, i, n: need(g), have: jobs[q.id].g[i] || 0 })).filter((t) => (FIELD.has(t.do) || t.trap) && t.map === mapId && t.have < t.n));
}

/** Hand over what goal `i` asks for, or with 'all' everything you have for the job. */
export function handOver(p, id, i, onGoal) {
  if (i === 'all') {
    let last = 'Nothing to hand over', any = false;
    (quest(id)?.goals || []).forEach((g, k) => { if (g.do !== 'give' || !(doer(p, quest(id)).quests[id]?.g[k] < need(g))) return; const e = handOver(p, id, k, onGoal); if (e) last = e; else any = true; });
    return any ? null : last;
  }
  const q = quest(id), st = q && doer(p, q).quests[id], g = q && q.goals[i];
  if (!st || st.s !== 'active' || !g || g.do !== 'give') return 'Nothing to hand over';
  const left = need(g) - st.g[i];
  if (left <= 0) return null;
  const n = consume(deliveryGrids(p), g.item, left, true);
  if (!n) return 'You have none that were found in a raid';
  st.g[i] += n;
  if (n === left) onGoal?.();
  return null;
}

export function turnIn(p, id) {
  const q = quest(id);
  if (!q || !complete(p, q)) return 'Not finished yet';
  const w = doer(p, q), scav = q.side === 'scav';
  w.quests[id].s = 'done';
  if (q.chapter) fitSecure(p);
  p.money += q.reward.money || 0;
  w.xp += q.reward.xp || 0;
  (scav ? w : p.traders[q.from]).rep += q.reward.rep || 0;
  const over = [];
  for (const [item, n] of q.reward.items || []) { const it = makeItem(item, { n, mag: 0 }); if (!addToGrid(p.stash, it)) over.push(it); }
  if (over.length) p.returns.push({ at: 0, items: over, from: scav ? MAREN.name : q.from });
  return null;
}

const partIs = (want, part) => !want || part === want || (!!part && regionOf(part).toLowerCase().endsWith(want));

/**
 * Something happened in a raid. Counted straight away - except reaching a place, which only
 * counts if you get out alive, so it is held until extraction.
 */
export function progress(p, what, info, held, side = 'contractor', onGoal) {
  let changed = false;
  for (const q of questsFor(side)) {
    const st = whose(p, side).quests[q.id];
    if (!st || st.s !== 'active') continue;
    q.goals.forEach((g, i) => {
      if (g.do !== what || st.g[i] >= need(g) || (g.map && g.map !== info.map)) return;
      if (FIELD.has(what)) {
        if (info.goal?.[0] !== q.id || info.goal[1] !== i) return;
        changed = true;
        // Something left behind counts when you are out, as a place you have been does.
        if (what === 'plant') { held.push([q.id, i]); return; }
        st.g[i] = Math.min(need(g), st.g[i] + (info.n || 1)); if (st.g[i] === need(g)) onGoal?.();
        return;
      }
      if (what === 'event') { if (g.kinds.includes(info.event)) { held.push([q.id, i]); changed = true; } return; }
      if (what === 'leave' && (g.quiet && info.shots || g.within && info.seconds > g.within * 60 || g.worth && info.worth < g.worth)) return;
      // District jobs use the actual box or breaker, never the player's
      // nearest room. A building may be inside a larger named district.
      if (g.zone && what!=='visit' && !info.zones?.includes(g.zone)) return;
      if (what === 'kill') {
        if (g.boss && info.boss!==g.boss) return;
        // Keep the old scavenger contracts inclusive, but a regular scav
        // cannot fill a guard slot. The Vale pair travels without guards.
        const who = g.who==='detail' && ['guard','boss'].includes(info.kind) ? 'detail'
          : g.who==='scav' && info.kind==='guard' ? 'scav' : info.kind;
        if ((g.who && g.who !== who) || !partIs(g.part, info.part) || (g.far && info.metres < g.far)) return;
        if (g.weapon && WEAPONS[info.weapon]?.calibre !== g.weapon) return;
      }
      if (what === 'visit') { if (g.zone === info.zone) { held.push([q.id, i]); changed = true; } return; }
      if (what === 'extract' && g.via && g.via !== info.via) return;
      st.g[i]++;
      if (st.g[i] === need(g)) onGoal?.();
      changed = true;
    });
  }
  return changed;
}
export function settleHeld(p, held, onGoal) {
  for (const [id, i] of held) {
    const q = quest(id), st = doer(p, q).quests[id];
    if (st?.s === 'active' && st.g[i] < need(q.goals[i])) {
      st.g[i] = need(q.goals[i]);
      onGoal?.();
    }
  }
}

// Validate and settle against one private copy. A retry after a lost reply
// sees different progress, so it cannot collect rewards or spend items twice.
export function turnInAll(p,{side,ids,preview},onGoal){
  const stale='Tasks or supplies changed. Review the list again.';
  if(!['contractor','scav'].includes(side)||!Array.isArray(ids)||!ids.length||
    ids.length>questsFor(side).length||ids.some(id=>typeof id!=='string'))return stale;
  const draft=structuredClone(p),plan=taskBatch(draft,side,ids,true);
  if(!plan.items.length&&!plan.finished.length||JSON.stringify(plan)!==preview)return stale;
  for(const id of plan.finished)if(turnIn(draft,id))return stale;
  Object.assign(p,draft);
  if(plan.items.length)onGoal?.();
  return null;
}
