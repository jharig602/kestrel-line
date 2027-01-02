// Routing is shared by the choice display and the last server-side boarding check.
// Everyone in the boarding party must be able to enter, even the party leader.
import { mapIds, mapDef } from '../shared/world/maps/index.js';
import { routeAccess } from '../shared/data/routes.js';
import { platform, aboard } from '../shared/world/rail.js';

export function destination(raid, player, kind) {
  if (player.role !== 'pmc' || !['train', 'tram'].includes(kind)) return null;
  const riders = [...raid.players.values()].filter(q => q === player ||
    player.squad && q.squad === player.squad && !q.over && q.actor.alive &&
    !q.actor.health.down && aboard(raid, q.actor, kind));
  const stops = kind === 'tram' ? ['tram','checkpoint','mall'] : mapIds();
  // Rotate in line order. A locked or unserved stop is skipped.
  const i = stops.indexOf(raid.mapId);
  if (i < 0) return null;
  for (const id of [...stops.slice(i+1), ...stops.slice(0,i)]) {
    if (mapDef(id) && riders.every(q => q.role === 'pmc' && q.conn.profile &&
        routeAccess(q.conn.profile, mapDef(id)).contractor.open) && platform(id, kind)) return id;
  }
  return null;
}
