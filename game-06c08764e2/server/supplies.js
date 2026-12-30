/**
 * The supply report: two places in every raid where up to three boxes have something extra in them (restockedAreas in loot.js). It used to
 * be named on the task list and never ticked off, so people opened every box there and took it for broken. Now it counts for the whole
 * squad, says how many are left, and is finished and paid when the last one has been searched. Which boxes they are is not told beforehand.
 */
import { S2C } from '../shared/net/protocol.js';
import { inSector } from '../shared/world/sector.js';
import { SUPPLY_REPORT } from '../shared/tuning.js';
import { restockedAreas } from './loot.js';

/** What this person's list says: [{ id, have, n }]. */
export function supplyReport(raid, p) {
  const { areas, boxes } = restockedAreas(raid.map, raid.seed);
  return areas.filter((z) => inSector(p.actor.sector, { x: z.x1, y: z.y1 })).map((z) => {
    const ids = [...boxes].filter(([, zone]) => zone === z.id).map(([id]) => id);
    return { id: z.id, have: ids.filter((id) => raid.containers.get(id)?.reportedBy?.has(p.side)).length, n: ids.length };
  });
}

/** Somebody has just searched a box. */
export function reportSupplies(raid, p, c) {
  const { areas, boxes } = restockedAreas(raid.map, raid.seed), zone = areas.find((z) => z.id === boxes.get(c.id));
  if (!zone || c.reportedBy?.has(p.side)) return;
  (c.reportedBy ||= new Set()).add(p.side);
  for (const q of raid.players.values()) {
    if (q.side !== p.side || q.over) continue;
    const supply = supplyReport(raid, q), row = supply.find((r) => r.id === zone.id); if (!row) continue;
    const done = row.have === row.n; if (done) q.stats.xp += SUPPLY_REPORT.XP;
    q.conn.send({ t: S2C.NOTE, soft: true, objective: done, supply, text: `${zone.name} · ${done ? `All ${row.n} restocked boxes searched · +${SUPPLY_REPORT.XP} XP` : `${row.have} of ${row.n} restocked boxes searched`}` });
  }
}
