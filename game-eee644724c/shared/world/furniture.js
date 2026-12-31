/**
 * Furniture you can go through: if it looks like something would be in it, something may be. Racks, shelves, desks, beds, tables.
 *
 * `map.furniture` is kept apart from `map.containers`, so nothing that places quests, safes or raid events by the boxes moves because of it.
 * The things are the solid ones the map already has (`fittings`), so what you search is exactly what you see. Loot is in server/furnishings.js.
 */
import { isQuiet, SPECIALTIES } from './draws.js';
import { MAT } from '../sim/materials.js';
import { roles } from './fixtureNames.js';
import { makeRng } from '../core/rng.js';
import { FURNITURE } from '../tuning.js';
import { reservations } from './roomLoot.js';
import { reserveAt } from '../items/lineSupply.js';

/** goods: what would be in it. By shape, unless the room says otherwise. null: nothing to open there. */
const SHAPES = { rack: 'goods', desk: 'desk', bunk: 'bed', ward: 'medical', meal: 'food', ski: 'sport', plant: 'garden' };
const ROOMS = {
  paper: 'print-level-4 custody records vaulted pilot assay-level-2 mill-level-3', food: 'auction cold reserves cottages',
  parts: 'trades winch-level-3 shop store aerial summit fuel hold hold-level-2', kit: 'stores barracks cache weigh parachute bondhouse customsAnnex inspection',
};
const BENCH = /bench|worktable/i;
// Storage only. Machines, controls and vehicles are scenery.
const DETAILS = {
  sorting: ['Sorting Table','paper'], pigeon: ['Mail Slots','paper',1], slab: ['Fish Market Stand','food'],
  chart: ['Chart Table','paper'], pallet: ['Sealed Pallet','goods'], scope: ['Instrument Bench','electric'],
  seedling: ['Seed Trays','garden'], bottles: ['Bottle Rack','food',1], microphone: ['Studio Desk','electric'],
  breakers: ['Breaker Cabinet','electric',1], berth: ['Berth','bed'],
};
const MODELS = {
  books: ['Bookshelf', 'paper', 1], bed: ['Bed', 'bed'], child: ['Child’s Bed', 'bed'], sofa: ['Sofa', 'sofa'], dining: ['Dining Table', 'food'], family: ['Kitchen Table', 'food'], mess: ['Mess Table', 'food'],
  wash: ['Washstand', 'bath'], bath: ['Bathroom Cabinet', 'bath'], shower: ['Shower Shelf', 'bath'], writing: ['Writing Desk', 'desk'], guestDesk: ['Guest Desk', 'desk'], reception: ['Reception Desk', 'desk'],
  lockers: ['Row of Lockers', 'clothes', 1], counter: ['Shop Counter', 'till'], till: ['Till', 'till'], host: ['Host Stand', 'till'], ticket: ['Ticket Counter', 'till'], tools: ['Tool Bench', 'parts'], parts: ['Parts Shelves', 'parts', 1], stock: ['Stock Shelves', 'goods', 1],
  dough: ['Baking Table', 'food'], oven: ['Oven', 'food'], bread: ['Bread Rack', 'food', 1], coffee: ['Coffee Counter', 'food'], pass: ['Kitchen Pass', 'food'], cold: ['Refrigerator', 'food', 1], stove: ['Stove', 'food'],
  bags: ['Luggage Shelves', 'clothes', 1], bagsCart: ['Luggage Cart', 'clothes'], fabric: ['Fabric Shelves', 'clothes', 1], hats: ['Hat Shelves', 'clothes', 1], yarn: ['Yarn Shelves', 'clothes', 1], quilt: ['Quilting Table', 'clothes'], tack: ['Tack Rack', 'parts', 1],
  dispense: ['Dispensing Counter', 'medical'], exam: ['Examination Table', 'medical'], keys: ['Key Cabinet', 'keys', 1], toys: ['Toy Shelves', 'clothes'], barrels: ['Barrels', 'food'], still: ['Still', 'food'], radio: ['Radio Bench', 'electric'], console: ['Radio Desk', 'electric'], cables: ['Cable Shelves', 'electric', 1],
  clocks: ['Clock Shelves', 'parts', 1], watch: ['Watchmaker’s Bench', 'parts'], glass: ['Glass Case', 'till'], feed: ['Feed Bins', 'garden'], skiRack: ['Ski Rack', 'sport', 1], interview: ['Interview Table', 'desk'], rope: ['Rope Shelves', 'parts', 1], net: ['Net Bench', 'parts'],
};
/** Seconds it takes, and how much room there is in it. */
const SIZE = { TIME: 1.3, W: 3, H: 2 };
const title = (s) => s.replace(/(^|[ -])([a-z])/g, (_, a, b) => a + b.toUpperCase());

function what(map, f) {
  const entry = f.model && (MODELS[f.model] || ((f.refined || f.standalone !== undefined) && DETAILS[f.model]));
  if (entry) { const [name, goods, tall] = entry; return { name, goods, tall: !!tall }; }
  const name = f.venue && roles[f.kind]?.[`${map.id}/${f.venue}`]; if (!name) return null;
  const goods = f.kind === 'machine' ? (BENCH.test(name) ? 'parts' : null) : f.kind === 'rack' ? Object.keys(ROOMS).find((k) => ROOMS[k].split(' ').includes(f.venue)) || 'goods' : SHAPES[f.kind];
  return goods ? { name: title(name), goods, tall: f.kind === 'rack' } : null;
}

export function furnish(map) {
  const boxes = new Set(map.containers.map((c) => `${c.z}.${Math.floor(c.x)}.${Math.floor(c.y)}`)), out = [];
  for (const f of map.fittings) {
    const it = what(map, f), z = f.z || 0, floor = map.floors[z]; if (!it || !floor) continue;
    const open = (x, y) => x >= 0 && y >= 0 && x < map.w && y < map.h && floor.walls.cells[y * map.w + x] === MAT.OPEN;
    // Still standing after everything else that changed the map, and somewhere to stand in front of it.
    let solid = true, side = false;
    for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) {
      if (open(x, y) || boxes.has(`${z}.${x}.${y}`)) solid = false;
      if (open(x + 1, y) || open(x - 1, y) || open(x, y + 1) || open(x, y - 1)) side = true;
    }
    if (!solid || !side) continue;
    out.push({ id: `f${z}.${f.x}.${f.y}`, kind: 'furniture', soft: true, goods: it.goods, name: it.name, tall: it.tall, time: SIZE.TIME, gw: SIZE.W, gh: SIZE.H, x: f.x + f.w / 2, y: f.y + f.h / 2, z, x0: f.x, y0: f.y, x1: f.x + f.w, y1: f.y + f.h, venue: f.venue || null });
  }
  return out;
}

/** Which of the old boxes makes sense inside what, best first. */
export const FITS = {
  goods: ['crate', 'toolbox', 'locker', 'ammobox'], kit: ['ammobox', 'crate', 'locker', 'medbox'], parts: ['toolbox', 'crate', 'ammobox'], paper: ['cabinet', 'locker'], desk: ['cabinet', 'locker'], keys: ['cabinet'], till: ['cabinet', 'locker'],
  bed: ['locker', 'ammobox', 'medbox', 'crate'], sofa: ['locker'], clothes: ['locker', 'crate'], sport: ['locker', 'crate', 'toolbox'], medical: ['medbox', 'cabinet'], bath: ['medbox'], food: ['locker', 'cabinet'], garden: ['toolbox', 'crate'], electric: ['toolbox', 'cabinet'],
};
/**
 * The user: "remove the random loot that's in the corners". What was in a box in the corner is in the furniture instead: the piece takes over the box itself, with its number,
 * its kind and all it would have held, so a map is worth what it was. Left alone: safes, whatever a job counts on, rations, and rooms with nothing to put it in.
 */
export function unbox(map) {
  const { fixed } = reservations(map), rng = makeRng(0x6b1d + map.w * 131 + map.h), size = (q) => (q.x1 - q.x0) * (q.y1 - q.y0);
  const roomOf = (c) => map.zones.filter((q) => (q.z || 0) === c.z && c.x >= q.x0 && c.x < q.x1 + 1 && c.y >= q.y0 && c.y < q.y1 + 1).sort((a, b) => size(a) - size(b))[0]?.id;
  // New fittings have their own searches. Keep legacy container allocation
  // on the original hosts so a decorative pass cannot drain whole rooms.
  const standalone = new Set(map.fittings.filter(f=>f.standalone).map(f=>'f'+(f.z||0)+'.'+f.x+'.'+f.y));
  const hosts = !standalone.size ? [...map.furniture] : map.furniture.filter(f => {
    if (standalone.has(f.id)) return false;
    // Hosted boxes must be reachable from the centre as well as the edges.
    const floor=map.floors[f.z], i=Math.floor(f.y)*map.w+Math.floor(f.x);
    return [1,-1,map.w,-map.w].some(d=>floor.walls.cells[i+d]===MAT.OPEN);
  });
  const free = rng.shuffle(hosts).map((f) => ({ f, room: roomOf(f), house: String(f.venue).replace(/-level-\d+$/, '') }));
  const loose = rng.shuffle(map.containers.filter((c) => c.kind !== 'safe' && !c.locked && !c.rations && !fixed.has(c) && !reserveAt(map.id, c))).map((c) => ({ c, room: roomOf(c) })), gone = new Set();
  // Nothing moves out of a room that would be left with hardly anything in it.
  const things = new Map(); for (const c of [...map.containers, ...hosts]) { const k = roomOf(c); things.set(k, (things.get(k) || 0) + 1); }
  const special = SPECIALTIES[map.id] || {}, boxes = new Map(); for (const o of loose) boxes.set(o.room, (boxes.get(o.room) || 0) + 1);
  // Between buildings only a few: a place is worth going to for what is in it. None out of the quiet ones (draws.js), a third at the most out of any other, and three more at the most into one.
  const homeOf = (room) => String(room).replace(/-level-\d+$/, ''), had = new Map(), left = new Map(), came = new Map(), add = (m, k) => m.set(k, (m.get(k) || 0) + 1); for (const c of map.containers) add(had, homeOf(roomOf(c)));
  const stays = (o, s) => { const from = homeOf(o.room), to = homeOf(s.room); return from !== to && (isQuiet(map, from) || (left.get(from) || 0) + 1 > had.get(from) / 3 || (came.get(to) || 0) >= 3); };
  const put = (same, most) => {
    for (const o of loose) {
      if (gone.has(o.c)) continue; let best = null, score = Infinity;
      for (const s of free) {
        const k = FITS[s.f.goods].indexOf(o.c.kind);
        if (s.taken || k < 0 || !same(o, s) || (o.room !== s.room && (things.get(o.room) <= 2 || (special[o.room] && boxes.get(o.room) <= 1))) || (most && stays(o, s))) continue;
        if (most && free.filter((q) => q.taken && q.room === s.room).length >= most * free.filter((q) => q.room === s.room).length) continue;
        const v = k * 6 + Math.hypot(s.f.x - o.c.x, s.f.y - o.c.y) * 0.2 + Math.abs(s.f.z - o.c.z) * 3; if (v < score) { score = v; best = s; }
      }
      if (!best) continue; best.taken = true; gone.add(o.c); things.set(o.room, things.get(o.room) - 1); if (o.room !== best.room) boxes.set(o.room, boxes.get(o.room) - 1); if (homeOf(o.room) !== homeOf(best.room)) { add(left, homeOf(o.room)); add(came, homeOf(best.room)); }
      const { f } = best, floor = map.floors[o.c.z], i = Math.floor(o.c.y) * map.w + Math.floor(o.c.x); floor.walls.cells[i] = MAT.OPEN; floor.containers = floor.containers.filter((q) => q !== o.c);
      Object.assign(o.c, { name: f.name, x: f.x, y: f.y, z: f.z, x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1, tall: f.tall, goods: f.goods, host: f.id }); map.floors[f.z].containers.push(o.c);
    }
  };
  put((o, s) => o.room === s.room);
  put((o, s) => o.room && s.house === String(o.room).replace(/-level-\d+$/, ''));
  // The rest may go to another building, if theirs has furniture and so no use for a box in the corner, and no room gets more than its share.
  const furnished = new Set(free.map((s) => s.room)); put((o) => furnished.has(o.room), 0.85);
  const used = new Set(free.filter((s) => s.taken).map((s) => s.f)); map.furniture = map.furniture.filter((f) => !used.has(f));
  // A map full of furniture has more of it empty, so that dressing its rooms makes it nicer to search and not a gold mine.
  const share = Math.min(1, (FURNITURE.FULL[map.id] ?? FURNITURE.FULL.any) / Math.max(1, map.furniture.length));
  for (const f of map.furniture) f.share = share;
}

/** A box in front of a gap one or two squares deep would shut it off for good. It goes into the gap instead. Loose boxes only: furniture stays where it is drawn. */
export function openPockets(map) {
  const w = map.w, dirs = [1, -1, w, -w], { fixed } = reservations(map);
  for (const f of map.floors) {
    const { cells } = f.walls, open = (i) => cells[i] === MAT.OPEN && f.deck[i];
    for (let i = w; i < cells.length - w; i++) {
      if (!open(i)) continue;
      const pocket = new Set([i]); for (const j of pocket) { for (const d of dirs) if (open(j + d)) pocket.add(j + d); if (pocket.size > 2) break; }
      if (pocket.size > 2) continue;
      const at = (c) => Math.floor(c.y) * w + Math.floor(c.x);
      const box = f.containers.find((c) => !c.host && !c.rations && !fixed.has(c) && !reserveAt(map.id, c) && dirs.some((d) => at(c) === i + d) && dirs.some((d) => open(at(c) + d) && !pocket.has(at(c) + d))); if (!box) continue;
      const from = at(box); cells[i] = cells[from]; cells[from] = MAT.OPEN; box.x = i % w + 0.5; box.y = Math.floor(i / w) + 0.5;
    }
  }
}

/** Where hands go: a rack is five metres long, and any part of it will do. Anything else is where it is. */
export function handleOf(c, from) {
  if (c.x0 === undefined || !c.name) return c; const IN = 0.25;
  return { x: Math.max(c.x0 + IN, Math.min(c.x1 - IN, from.x)), y: Math.max(c.y0 + IN, Math.min(c.y1 - IN, from.y)), z: c.z, sector: c.sector };
}
/** The squares right beside something you open, the nearest sides first and the corners last. A box stands on one square, a rack on several. */
export function besides(c) {
  const x0 = c.x0 ?? Math.floor(c.x), y0 = c.y0 ?? Math.floor(c.y), x1 = c.x1 ?? x0 + 1, y1 = c.y1 ?? y0 + 1, out = [];
  for (let x = x0; x < x1; x++) out.push([x + 0.5, y1 + 0.5], [x + 0.5, y0 - 0.5]);
  for (let y = y0; y < y1; y++) out.push([x1 + 0.5, y + 0.5], [x0 - 0.5, y + 0.5]);
  return out.concat([[x0 - 0.5, y0 - 0.5], [x1 + 0.5, y0 - 0.5], [x0 - 0.5, y1 + 0.5], [x1 + 0.5, y1 + 0.5]]);
}
/** Everything on a map that opens. */
export const searchable = (map) => (map.everything ||= [...map.containers, ...(map.furniture || [])]);
