/**
 * Compiling a floor from ASCII.
 *
 * One grid of characters per storey. A character is one of:
 *
 *   .  floor     ~  void: a hole down to the storey below
 *   >  way up    <  way down
 *   # b R s w g f n o    wall materials (shared/sim/materials.js)
 *   C M T L S F A        something to search (CONTAINERS below), standing on that tile
 *
 * Containers live in the ASCII rather than in a coordinate list so that moving a wall
 * cannot leave a safe floating in the road.
 */

import { LEGEND, MAT, isOpaque } from '../sim/materials.js';
import { DECK, DECK_LEGEND, DECK_CHARS } from '../sim/deck.js';

/** What each searchable thing is. `time` is seconds to search; loot is in server/loot.js. */
export const CONTAINERS = {
  C: { kind: 'crate', name: 'Supply Crate', mat: MAT.LOW, time: 2.2, w: 5, h: 3 },
  M: { kind: 'medbox', name: 'Medical Box', mat: MAT.LOW, time: 1.8, w: 4, h: 2 },
  T: { kind: 'toolbox', name: 'Tool Chest', mat: MAT.LOW, time: 1.8, w: 4, h: 3 },
  L: { kind: 'locker', name: 'Locker', mat: MAT.TALL, time: 1.5, w: 3, h: 4 },
  F: { kind: 'cabinet', name: 'Filing Cabinet', mat: MAT.TALL, time: 1.5, w: 3, h: 3 },
  A: { kind: 'ammobox', name: 'Ammunition Box', mat: MAT.LOW, time: 1.6, w: 4, h: 2 },
  S: { kind: 'safe', name: 'Strongbox', mat: MAT.LOW, time: 3.5, w: 4, h: 4 },
};

export function floorFromAscii(rows, { ground = false, z = 0 } = {}) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));

  const walls = new Uint8Array(w * h);
  const deck = new Uint8Array(w * h);
  const containers = [];

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = x < row.length ? row[x] : (ground ? '.' : '~');
      const i = y * w + x;

      if (ch === '!') { // Off the playable perimeter, including water between piers.
        walls[i] = MAT.VOID; deck[i] = DECK.NONE;
      } else if (DECK_CHARS.has(ch)) {
        deck[i] = DECK_LEGEND[ch];
        // The ground is the ground. Void at floor 0 would be a pit, which nothing supports.
        if (ground && deck[i] === DECK.NONE) deck[i] = DECK.SOLID;

        // A hole in the deck is written into the WALL grid as MAT.VOID: solid to movement,
        // transparent to sight, free to bullets. Doing it here rather than special-casing
        // holes downstream is why movement, vision and ballistics needed no changes at all
        // to work on an upper storey.
        walls[i] = deck[i] === DECK.NONE ? MAT.VOID : MAT.OPEN;
      } else if (CONTAINERS[ch]) {
        const c = CONTAINERS[ch];
        walls[i] = c.mat;
        deck[i] = DECK.SOLID;
        containers.push({ id: `${z}.${x}.${y}`, kind: c.kind, name: c.name, time: c.time, gw: c.w, gh: c.h, x: x + 0.5, y: y + 0.5, z });
      } else {
        const m = LEGEND[ch];
        walls[i] = m === undefined ? MAT.CONCRETE : m;
        // A wall stands on a floor. Without this, shooting at an interior wall on an upper
        // storey would find a hole where the wall is footed.
        deck[i] = DECK.SOLID;
      }
    }
  }

  return { walls: { w, h, cells: walls }, deck, w, h, containers, surface: null };
}

/** Every floor of a map, ground first. */
export function floorsFromAscii(floorRows) {
  return floorRows.map((rows, z) => floorFromAscii(rows, { ground: z === 0, z }));
}

export const SURFACES = ['snow', 'road', 'wood', 'tile', 'metal', 'rock'];
/** What is underfoot out of doors. Anywhere else has a roof or another storey on it. */
const OUTSIDE = new Set(['snow', 'road', 'rock']);
/** Has this place got a room round it? */
export const indoors = (floor, x, y, w) => { const i = Math.floor(y) * w + Math.floor(x); return !floor.openAir?.[i] && !OUTSIDE.has(SURFACES[floor.surface[i]]); };

/**
 * Where a storey has no floor, is that open air, a stairwell, or the roof of the lower building
 * next door? The map only says "nothing here". It is a roof if it is over a room and joined to the
 * sky; a stairwell or a gallery is over a room but shut in by the walls of its own storey.
 */
function roofedOver(f, below) {
  const W = f.w, H = f.h, sky = new Uint8Array(W * H), out = new Uint8Array(W * H), todo = [];
  const indoors = (i) => !below.openAir?.[i] && !OUTSIDE.has(SURFACES[below.surface[i]]);
  for (let i = 0; i < W * H; i++) if (f.deck[i] === DECK.NONE && !indoors(i)) { sky[i] = 1; todo.push(i); }
  while (todo.length) {
    const i = todo.pop(), x = i % W, y = (i - x) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy, j = b * W + a;
      if (a >= 0 && b >= 0 && a < W && b < H && !sky[j] && f.deck[j] === DECK.NONE) { sky[j] = 1; todo.push(j); }
    }
  }
  // The top of a wall is not something you see down through either.
  for (let i = 0; i < W * H; i++) out[i] = f.deck[i] === DECK.NONE && (sky[i] && indoors(i) || isOpaque(below.walls.cells[i])) ? 1 : 0;
  return out;
}

/**
 * Compile a definition into the object the simulation runs on. The server and the client
 * both call this on the same definition, so there is one idea of where everything is.
 *
 * `zones` are named rectangles, later ones on top. They name places in the HUD, choose what
 * is underfoot (and so how loud you are), and give quests somewhere to send you.
 */
export function compileMap(def) {
  const floors = floorsFromAscii(def.floors);
  const zones = def.zones || [];
  floors.forEach((f, z) => {
    f.basement = z === def.basement;
    f.surface = new Uint8Array(f.w * f.h).fill(SURFACES.indexOf(f.basement ? 'rock' : def.surface || 'snow'));
    if (!z && zones.some(q=>q.openAir)) f.openAir = new Uint8Array(f.w*f.h);
    for (const q of zones) {
      if ((q.z || 0) !== z || !q.surface) continue;
      const s = SURFACES.indexOf(q.surface);
      for (let y = q.y0; y <= q.y1; y++) {
        const a = y * f.w + q.x0, b = y * f.w + q.x1 + 1;
        f.surface.fill(s, a, b);
        f.openAir?.fill(q.openAir ? 1 : 0, a, b);
      }
    }
  });
  // A landmark goes into the one wall grid like everything else, so what is drawn is what stops you.
  for (const m of def.marks || []) {
    if (m.openSpan) continue; // The authored floor separates the two crane bogies.
    const f = floors[m.z || 0];
    for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) f.walls.cells[y * f.w + x] = m.mat;
  }
  for (let z = 1; z < floors.length; z++) floors[z].roofed = floors[z].basement
    ? new Uint8Array(floors[z].w * floors[z].h).fill(1) // sealed ceiling, no gallery portals
    : roofedOver(floors[z], floors[z - 1]);
  return {
    contour:def.contour, fittings:def.fittings || [], trails:def.trails || [], id: def.id, name: def.name, blurb: def.blurb, floors, zones, basement: def.basement,
    /** Ground floor, for the places that only ever want the outline. */
    grid: floors[0].walls,
    w: floors[0].w, h: floors[0].h, floorCount: floors.length,
    spawns: def.spawns || [], extracts: def.extracts || [], posts: def.posts || [], haunts: def.haunts || [], marks: def.marks || [],
    containers: floors.flatMap((f) => f.containers),
    key: def.key || null, light: def.light || 'dusk', danger: def.danger || 1,
  };
}

/** The wall grid for a floor - what the existing 2D primitives all expect. */
export function wallsOf(map, z) {
  const f = map.floors[z];
  return f ? f.walls : map.floors[0].walls;
}

export function surfaceAt(map, x, y, z = 0) {
  const f = map.floors[z];
  if (!f || !f.surface) return 'road';
  const tx = Math.floor(x), ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= f.w || ty >= f.h) return 'road';
  return SURFACES[f.surface[ty * f.w + tx]];
}

export function inZone(zone,point) {
  return (zone.z||0)===(point.z||0) && point.x>=zone.x0 && point.x<zone.x1+1
    && point.y>=zone.y0 && point.y<zone.y1+1;
}

// Use the same floor numbers as the atlas. The basement has the highest
// internal index, so numbering it as another upstairs room is misleading.
export function objectivePlace(map,id) {
  const zone=map.zones.find(z=>z.id===id);
  if(!zone)return id;
  const suffix=zone.z ? zone.z===map.basement?'Basement':'Floor '+(zone.z+1) :
    map.id==='checkpoint' && zone.name==='Motor Pool' ? ({garage:'West','garage-row':'East',motorpool:'Southeast'})[id] : '';
  return suffix?zone.name+' · '+suffix:zone.name;
}

export function zonesAt(map,point) {
  return map.zones.filter(q=>inZone(q,point)).map(q=>q.id);
}

/** The smallest named zone containing a point, or null. */
export function zoneAt(map, x, y, z = 0) {
  let best = null, area = Infinity;
  for (const q of map.zones || []) {
    if ((q.z || 0) !== z || !q.name || x < q.x0 || y < q.y0 || x > q.x1 + 1 || y > q.y1 + 1) continue;
    const a = (q.x1 - q.x0 + 1) * (q.y1 - q.y0 + 1);
    if (a < area) { area = a; best = q; }
  }
  return best;
}
