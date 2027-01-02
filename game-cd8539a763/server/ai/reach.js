// Use the same handles, sectors and wall test as a player, including long shelves.
import { ACTION } from '../../shared/tuning.js';
import { canTouch } from '../../shared/sim/vision.js';
import { besides, handleOf } from '../../shared/world/furniture.js';
import { inSector } from '../../shared/world/sector.js';
import { navFor, snap, pointOf } from './nav.js';

export function inReach(raid, a, item) {
  return !!item && inSector(a.sector, item) && canTouch(raid.map, a, handleOf(item, a), ACTION.REACH);
}

export function lootSpot(raid, bot, id) {
  const c = raid.containers.get(id) || raid.ground.get(id), a = bot.actor;
  if (!c || c.locked || c.dispatch || !inSector(a.sector, c)) return null;
  const nav = navFor(raid.map);
  let best = null, cost = Infinity;
  // Approach from our own side. A nearby navigable tile may be across a wall.
  for (const [x,y] of [[c.x,c.y], ...besides(c)]) {
    const index = snap(nav, x, y, c.z, 0);
    if (index < 0) continue;
    const p = pointOf(nav, index), handle = handleOf(c,p);
    const reach = Math.hypot(p.x-handle.x, p.y-handle.y);
    const score = Math.hypot(a.x-p.x, a.y-p.y) + Math.max(0,reach-1.4)*5;
    if (score < cost && inReach(raid,p,c)) { best = p; cost = score; }
  }
  return best;
}

export function available(raid, bot) {
  const id = bot.looting, item = raid.containers.get(id) || raid.ground.get(id);
  if (!item || item.locked || item.dispatch || item.touched || !inReach(raid,bot.actor,item)) return false;
  for (const p of raid.players.values()) if (p.open === id || p.action?.kind === 'search' && p.action.id === id) return false;
  return true;
}
