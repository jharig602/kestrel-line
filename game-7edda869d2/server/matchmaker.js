/**
 * Which raid a player lands in, and the one clock that advances all of them.
 *
 * ONE LOOP FOR EVERY RAID, not a timer each. N drifting timers drift by N different
 * amounts, so two raids on one server would run at measurably different speeds.
 */

import { SIM } from '../shared/tuning.js';
import { createRaid, tickRaid, raidExpired } from './raid.js';

const raids = new Set();
/** An open raid takes newcomers for this long. After that the good spawns are stale. */
const JOIN_WINDOW = 180;

export function openRaid(mapId, { late = false, shared, onEnd, onProgress, party = null, more = 0, crew = 1, level = 1 }) {
  if (shared) {
    for (const r of raids) {
      if (r.open && !r.assembly && !r.cancelled && r.mapId === mapId && r.world.tick < JOIN_WINDOW * SIM.HZ && r.players.size < 4) return r;
    }
  }
  const raid = createRaid(mapId, undefined, { populate: true, late, open: shared, onEnd, onProgress, party, more, crew, level });
  raids.add(raid);
  console.log(`[raid] ${raid.id} opened: ${mapId}${shared ? ' (open)' : ''}, ${raid.bots.length} on the map`);
  return raid;
}

export function raidWith(profileId) {
  for (const r of raids) for (const p of r.players.values()) if (p.profileId === profileId && !p.over) return r;
  return null;
}
export function activeRaids() { return [...raids]; }

let timer = null;

/** What a raid costs to run, in ms a tick, and the seconds of it that were never played. For the raid log. */
function spent(raid, ms) {
  const c = raid.cost || (raid.cost = { ticks: 0, ms: 0, worst: 0, lost: 0 });
  // The first second is everybody arriving and finding their way, once, behind the loading screen.
  if (raid.world.tick < SIM.HZ) return;
  c.ticks++; c.ms += ms; c.worst = Math.max(c.worst, ms);
}

export function startClock() {
  if (timer) return;
  let last = performance.now();
  let accum = 0;

  // Fires about twice per tick and steps from an accumulator, so the sim rate does not
  // depend on how punctual Node happens to be.
  timer = setInterval(() => {
    const now = performance.now();
    accum += (now - last) / 1000;
    last = now;
    let steps = 0;
    while (accum >= SIM.DT && steps < SIM.MAX_CATCHUP_TICKS) {
      for (const raid of raids) {
        // One broken raid must not take every other one down with it.
        try { const t = performance.now(); tickRaid(raid); spent(raid, performance.now() - t); } catch (e) { console.error(`[raid] ${raid.id} failed`, e); raids.delete(raid); raid.onClose?.(raid,true); for (const p of raid.players.values()) p.conn.close('raid error'); }
      }
      accum -= SIM.DT;
      steps++;
    }
    // Debt beyond the cap is written off. Repaying it is how one stall becomes a stutter.
    if (accum > SIM.DT * SIM.MAX_CATCHUP_TICKS) { for (const raid of raids) if (raid.cost) raid.cost.lost += accum; accum = 0; }
    for (const raid of raids) if (raidExpired(raid)) { raids.delete(raid); raid.onClose?.(raid,true); console.log(`[raid] ${raid.id} closed`); }
  }, Math.max(1, Math.floor(1000 / SIM.HZ / 2)));
}
