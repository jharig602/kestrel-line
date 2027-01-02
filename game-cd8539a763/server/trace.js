/**
 * The Intelligence Office looks for one thing in the next Viper raid (asked for by the user): what is ordered in the Supply desk is looked for
 * when the raid begins, and if it is there, the player and their squad are told where. If not, most of the money comes back.
 *
 * It changes nothing about what there is. A box is filled when somebody first opens it, so for a trace every box is decided beforehand, out of
 * the same tables with its own random numbers, and kept in `c.planned` until it is opened. Nothing is reserved: whoever gets there first has it.
 */
import { SIM, TRACE, rung } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { makeRng } from '../shared/core/rng.js';
import { inSector } from '../shared/world/sector.js';
import { zoneAt } from '../shared/world/floors.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { makeInvGrid, addToGrid, carriedGrids } from '../shared/items/inventory.js';
import { fillContainer } from './loot.js';
import { fillFurniture } from './furnishings.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const own = (raid, id) => { let k = raid.seed ^ 0x1b56c4e9; for (const ch of id) k = Math.imul(k ^ ch.charCodeAt(0), 16777619); return makeRng(k); };

/** What is in a box nobody has been at. */
export function rollBox(raid, c, rng) {
  // A long crossing can take more time than the first thirst interval.
  // These lockers can be depleted by earlier visitors like all other loot.
  if (c.rations) { const g = makeInvGrid(c.gw, c.gh); for (const id of ['l-water', 'l-rusks']) addToGrid(g, makeItem(id, { fir: true })); return g; }
  return c.soft ? fillFurniture(c, raid.seed, raid.mapId) : fillContainer(c, rng, raid.map.danger, null, { mapId: raid.mapId, seed: raid.seed, map: raid.map, stops: raid.stops });
}
/** Every box of the raid decided, those already open left as they are. */
export function decide(raid) {
  for (const c of raid.containers.values()) if (!c.grid && !c.planned && !c.stay) c.planned = rollBox(raid, c, own(raid, c.id));
}
/** Where one of these lies, as { item, c } with the box or the thing on the ground: the nearest that needs no key first. */
function spot(raid, sector, from, id) {
  const all = [];
  for (const c of raid.containers.values()) {
    if (c.stay || !inSector(sector, c)) continue;
    const e = (c.grid || c.planned)?.items.find((q) => q.item.id === id); if (e) all.push({ item: e.item, c });
  }
  for (const g of raid.ground.values()) if (g.item?.id === id && inSector(sector, g)) all.push({ item: g.item, c: g });
  const far = ({ c }) => gap(c, from) + (c.locked ? 1000 : 0);
  return all.sort((a, b) => far(a) - far(b))[0] || null;
}
/** A place to put the mark that is only near it: another box so and so far away. */
function nearby(raid, c, [least, most]) {
  const all = [...raid.containers.values()].filter((q) => gap(q, c) >= least && gap(q, c) <= most);
  return all.length ? own(raid, c.id + '/near').pick(all) : c;
}

/** Called as they go in. Gives for each thing ordered whether it is out there. */
export function lookFor(raid, p, ids, level) {
  decide(raid);
  return ids.map((id) => {
    const at = spot(raid, p.actor.sector, p.actor, id), t = { n: (raid.traces ||= []).length, id, owner: p.actor.id, by: p.actor.name, side: p.side, level, found: !!at };
    raid.traces.push(t); if (!at) return false;
    const { c, item } = at, zone = zoneAt(raid.map, c.x, c.y, c.z) || zoneAt(raid.map, c.x, c.y, 0), exact = level >= TRACE.BOX_LEVEL, near = !exact && nearby(raid, c, level >= TRACE.PLACE_LEVEL && !zone ? TRACE.CLOSE : TRACE.NEAR);
    // So that no lead and no strongbox puts something else in there.
    c.traced = true;
    Object.assign(t, { uid: item.uid, box: c.id, place: zone?.name || 'the open ground', x: c.x, y: c.y, z: c.z });
    const floor = raid.map.floors?.[c.z]?.basement ? ' · Below ground' : c.z ? ' · Upstairs' : '';
    t.text = exact ? `${c.item ? 'Lying on the ground' : `In the ${c.name}`}${floor}${c.locked ? ' · Locked' : ''}` : level >= TRACE.PLACE_LEVEL && zone ? `Somewhere inside${floor}` : `Within ${level >= TRACE.PLACE_LEVEL ? TRACE.CLOSE[1] : TRACE.NEAR[1]} m of the mark`;
    t.via = level >= TRACE.PLACE_LEVEL ? t.place : 'Search area'; t.mark = exact ? { at: { x: c.x, y: c.y, z: c.z }, box: c.item ? undefined : c.id } : level >= TRACE.PLACE_LEVEL && zone ? { zone: zone.id } : { at: { x: near.x, y: near.y, z: near.z } };
    return true;
  });
}

const say = (p, text, objective = false) => p.conn.send({ t: S2C.NOTE, soft: true, text, objective });
/** Twice a second: told once, then watched. */
export function stepTraces(raid) {
  if (!raid.traces || raid.world.tick < TRACE.TELL * SIM.HZ) return;
  for (const t of raid.traces) {
    const mates = [...raid.players.values()].filter((q) => !q.over && q.side === t.side), name = itemDef(t.id).name;
    if (!t.told) {
      t.told = true; const owner = mates.find((q) => q.actor.id === t.owner);
      if (!t.found) { if (owner) say(owner, `${name}: no sign of it in this raid · Most of your money is back`); continue; }
      for (const q of mates) say(q, `${name}: ${t.level >= TRACE.PLACE_LEVEL ? t.place : 'somewhere near the mark'} · On your map`, true);
    }
    if (!t.found || t.done || t.moved) continue;
    const c = raid.containers.get(t.box), g = c ? c.grid || c.planned : null;
    if (c ? g?.items.some((e) => e.item.uid === t.uid) : raid.ground.has(t.box)) continue;
    // A stack is somebody else's the moment it is put with another, so standing there counts as well.
    const got = mates.some((q) => carriedGrids(q.inv).some((k) => k.items.some((e) => e.item.uid === t.uid)) || q.actor.alive && q.actor.z === t.z && gap(q.actor, t) < 4);
    t[got ? 'done' : 'moved'] = true; for (const q of mates) say(q, got ? `${name} found` : `${name}: somebody else got to it first`, got);
  }
}
/** For the list and the map of this player. */
export const traceRows = (raid, p) => (raid.traces || []).filter((t) => t.told && t.found && !t.done && t.side === p.side).map((t) => ({
  id: 'trace/' + t.n, kind: 'activity', label: t.owner === p.actor.id ? 'Item search' : `Item search · ${t.by}`, name: t.moved ? itemDef(t.id).name : `${itemDef(t.id).name} · ${t.via}`,
  text: t.moved ? 'It has been taken. Whoever has it may still be out there' : t.text, ...(t.moved ? { count: 'Gone' } : t.mark) }));
