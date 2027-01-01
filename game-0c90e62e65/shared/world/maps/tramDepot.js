/**
 * TRAM DEPOT: one building, no way round it. A small early map (the user asked), the floor plan approved by them on 2027-01-01.
 * Rooms share their walls, so it does not go through the district builder. Plan metres are the ones on issue #129; OFF is the rim round it.
 */
const OFF = 3, W = 104, H = 68;
export const size = [W + 1 + 2 * OFF, H + 1 + 2 * OFF];

/** id, name, x, y, width, height, what furnishes it, what is underfoot, floor. 2 is downstairs. */
const ROOMS = [
  ['paint', 'Paint Shop', 0, 0, 22, 20, 'machine', 'metal'], ['ticket', 'Ticket Office', 22, 0, 24, 14, 'desk', 'wood'],
  ['waiting', 'Waiting Hall', 46, 0, 26, 14, 'pew', 'tile'], ['workshop', 'Workshop', 72, 0, 32, 20, 'machine', 'metal'],
  ['lost', 'Lost Property', 0, 20, 14, 26, 'rack', 'wood'], ['power', 'Power Room', 90, 20, 14, 30, 'screen', 'metal'],
  ['boiler', 'Boiler Room', 0, 46, 14, 22, 'machine', 'metal'], ['canteen', 'Canteen', 14, 50, 24, 18, 'meal', 'tile'],
  ['lockers', 'Drivers’ Lockers', 38, 50, 22, 18, 'bunk', 'wood'], ['sand', 'Sand Store', 60, 50, 22, 18, 'rack', 'metal'],
  ['dispatch', 'Dispatch', 82, 50, 22, 18, 'desk', 'wood'],
  ['control', 'Control Room', 82, 50, 11, 18, 'screen', 'wood', 1], ['archive', 'Archive', 93, 50, 11, 18, 'rack', 'wood', 1],
  ['steam', 'Steam Tunnel', 0, 46, 28, 7, null, 'metal', 2], ['platform', 'Old Platform', 0, 53, 14, 15, 'pew', 'tile', 2], ['lamps', 'Lamp Store', 14, 53, 14, 15, 'rack', 'metal', 2],
];
const HALL = [14, 14, 76, 36];
/** Two squares wide, each. x, y, 'h' in a wall that runs east to west, 'v' in one that runs north to south, floor. */
const DOORS = [
  [17, 14, 'h'], [30, 14, 'h'], [39, 14, 'h'], [52, 14, 'h'], [64, 14, 'h'], [80, 14, 'h'], [14, 26, 'v'], [14, 38, 'v'], [90, 26, 'v'], [90, 42, 'v'],
  [24, 50, 'h'], [33, 50, 'h'], [47, 50, 'h'], [70, 50, 'h'], [85, 50, 'h'], [22, 8, 'v'], [46, 5, 'v'], [72, 8, 'v'], [14, 57, 'v'], [38, 58, 'v'], [60, 58, 'v'], [82, 60, 'v'],
  [6, 46, 'h'], [96, 50, 'h'], [4, 20, 'h'], [99, 20, 'h'], [93, 57, 'v', 1], [5, 53, 'h', 2], [19, 53, 'h', 2], [14, 60, 'v', 2],
];
/** Cars anybody can walk through: 22 long, 5 wide, two doors a side. */
export const TRAMS = [[18, 19, '4'], [46, 19, '9'], [28, 28, '2'], [60, 28, '17'], [20, 37, '6'], [56, 37, '11']].map(([x, y, n]) => ({ x: x + OFF, y: y + OFF, w: 22, h: 5, n }));
/** What is in the corners of a room, out of CONTAINERS. */
const STOCK = { paint: 'TCT', ticket: 'FSF', waiting: 'CLC', workshop: 'TAT', lost: 'LCL', power: 'TFT', boiler: 'TCT', canteen: 'CMC', lockers: 'LAL', sand: 'CTC', dispatch: 'FAF', control: 'FSA', archive: 'FFC', platform: 'LCM', lamps: 'TCT' };

export function tramDepot(meta) {
  const [w, h] = size, blank = (c) => Array.from({ length: h }, () => Array(w).fill(c)), floors = [blank('!'), blank('~'), blank('~')];
  const zones = [], fittings = [], doors = [], posts = [], N = w * h;
  const rect = (x, y, W, H, fn) => { for (let j = y; j < y + H; j++) for (let i = x; i < x + W; i++) fn(i, j); };
  const box = (x, y, W, H, z) => rect(x, y, W + 1, H + 1, (i, j) => {
    const g = floors[z], edge = i === x || j === y || i === x + W || j === y + H;
    if (!edge) g[j][i] = '.'; else if (!'bg'.includes(g[j][i])) g[j][i] = 'b';
  });
  const land = { w, h, W: w, H: h, lines: [], blocks: [], props: [], rooms: [], trees: [], spans: [], coverCells: new Uint8Array(N), cover: [], towns: [], roads: [], rail: [], brush: [], hides: [], fields: [], sites: [], pantry: [], localRuns: [], returnRuns: {}, hub: meta.name, surface: new Uint8Array(N), relief: new Int16Array(N), trams: TRAMS, rails: [20.2, 23.8, 29.2, 32.8, 38.2, 41.8].map((y) => y + OFF) };
  for (const [id, name, x, y, W, H, furnish, surface, z = 0] of ROOMS) {
    box(x + OFF, y + OFF, W, H, z);
    zones.push({ id, name, z, x0: x + OFF, x1: x + W + OFF, y0: y + OFF, y1: y + H + OFF, surface, furnish });
  }
  // Last, so that the hall cuts its corner out of the Paint Shop and the Workshop.
  box(HALL[0] + OFF, HALL[1] + OFF, HALL[2], HALL[3], 0);
  zones.push({ id: 'hall', name: 'Tram Hall', z: 0, x0: HALL[0] + OFF, x1: HALL[0] + HALL[2] + OFF, y0: HALL[1] + OFF, y1: HALL[1] + HALL[3] + OFF, surface: 'metal' });
  // Panes between the rooms and the hall, and upstairs over the hall: who is in the light is seen.
  const pane = (x, y, z = 0) => { if (floors[z][y + OFF][x + OFF] === 'b') floors[z][y + OFF][x + OFF] = 'g'; };
  for (const x of [26, 27, 34, 35, 43, 56, 57, 60, 61, 68, 76, 77, 86]) pane(x, 14);
  for (const x of [20, 29, 30, 43, 52, 53, 66, 75, 76]) pane(x, 50);
  for (const y of [31, 32, 34]) { pane(14, y); pane(90, y); }
  for (const x of [85, 86, 88, 89, 96, 97, 99, 100]) pane(x, 50, 1);
  const keep = [new Set(), new Set(), new Set()], clear = (x, y, r, z) => rect(x - r, y - r, 2 * r + 1, 2 * r + 1, (i, j) => keep[z].add(j * w + i));
  for (const [x, y, way, z = 0] of DOORS) {
    const across = way === 'h', X = x + OFF, Y = y + OFF;
    for (const [i, j] of [[X, Y], [across ? X + 1 : X, across ? Y : Y + 1]]) { floors[z][j][i] = '.'; clear(i, j, 2, z); }
    if (!z) doors.push({ x: X, y: Y, k: zones.find((q) => q.id !== 'hall' && !q.z && X >= q.x0 && X <= q.x1 && Y >= q.y0 && Y <= q.y1)?.id || 'hall' });
  }
  for (const t of TRAMS) {
    rect(t.x, t.y, t.w, t.h, (i, j) => { const end = i === t.x || i === t.x + t.w - 1, side = j === t.y || j === t.y + t.h - 1; if (end || side) floors[0][j][i] = side && (i - t.x) % 4 !== 1 || end && j === t.y + 2 ? 'g' : 'v'; });
    for (const d of [4, 16]) for (const j of [t.y, t.y + t.h - 1]) floors[0][j][t.x + d] = floors[0][j][t.x + d + 1] = '.';
    zones.push({ id: 'tram-' + t.n, name: 'Tram ' + t.n, z: 0, x0: t.x, x1: t.x + t.w - 1, y0: t.y, y1: t.y + t.h - 1, surface: 'wood' });
    // Benches down one side, so that the other is a way through.
    for (const d of [8, 12]) { floors[0][t.y + 1][t.x + d] = floors[0][t.y + 1][t.x + d + 1] = 'o'; fittings.push({ kind: 'pew', x: t.x + d, y: t.y + 1, w: 2, h: 1, z: 0, venue: 'tram-' + t.n }); }
    floors[0][t.y + 3][t.x + (t.n % 2 ? 1 : 20)] = 'L';
  }
  const stair = (x, y, lo, hi) => { floors[lo][y + OFF][x + OFF] = '>'; floors[hi][y + OFF][x + OFF] = '<'; for (const z of [lo, hi]) clear(x + OFF, y + OFF, 2, z); };
  stair(89, 64, 0, 1); stair(100, 64, 0, 1);
  // Downstairs hangs below the ground: a way down from there is a way up from here.
  for (const [x, y] of [[9, 49], [11, 64]]) { floors[0][y + OFF][x + OFF] = '<'; floors[2][y + OFF][x + OFF] = '>'; for (const z of [0, 2]) clear(x + OFF, y + OFF, 2, z); }
  const spot = (x, y) => ({ x: x + OFF + 0.5, y: y + OFF + 0.5, z: 0 });
  const extracts = meta.gates.map((g) => { const [x, y, z = 0] = { front: [59, 2], west: [17, 47], east: [87, 47], steam: [25, 49, 2] }[g.id]; clear(x + OFF, y + OFF, 2, z); return { ...g, ...spot(x, y), z, approach: g.name }; });
  const marks = Object.entries({ 'tram-board': [57, 12], 'paint-rig': [9, 9], 'turning-lathe': [87, 6], 'old-clock': [51, 33], 'sand-hopper': [70, 62], 'coal-heap': [5, 62] }).map(([id, [x, y]]) => {
    const [name, W, H, mat] = meta.icons[id], m = { id, kind: id, x: x + OFF, y: y + OFF, w: W, h: H, mat, name, z: 0 };
    rect(m.x, m.y, W, H, (i, j) => { if (floors[0][j][i] !== '.') throw Error('Occupied landmark ' + id); floors[0][j][i] = 'v'; }); rect(m.x - 1, m.y - 1, W + 2, H + 2, (i, j) => keep[0].add(j * w + i)); return m;
  });
  // Nobody starts beside Dispatch or the Workshop: that is where a boss may be.
  const spawns = [[4, 4, 'paint-rig', 'Paint Shop'], [50, 8, 'tram-board', 'Waiting Hall'], [5, 33, 'paint-rig', 'Lost Property'], [7, 57, 'coal-heap', 'Boiler Room'], [26, 64, 'coal-heap', 'Canteen'], [98, 36, 'old-clock', 'Power Room']].map(([x, y, mark, name], k) => { clear(x + OFF, y + OFF, 2, 0); return { id: 'tram-' + k, name, mark, ...spot(x, y), radius: 1.05, featured: k === 1 }; });
  for (const [x, y, z, role] of [[86, 56, 1, 'boss'], [90, 60, 1, 'guard'], [86, 58, 0, 'guard']]) { posts.push({ role, ...(role === 'boss' ? { id: 'motorman' } : {}), ...spot(x, y), z }); clear(x + OFF, y + OFF, 1, z); }
  const ways = new Set(keep[0]), open2 = (x, y, W, H) => { let ok = true; rect(x, y, W, H, (i, j) => { if (floors[0][j][i] !== '.' || ways.has(j * w + i)) ok = false; }); return ok; };
  rect(HALL[0] + OFF, HALL[1] + OFF, HALL[2] + 1, HALL[3] + 1, (i, j) => keep[0].add(j * w + i));
  const open = (x, y, W, H, z) => { let ok = true; rect(x, y, W, H, (i, j) => { if (floors[z][j]?.[i] !== '.' || keep[z].has(j * w + i)) ok = false; }); return ok; };
  for (const q of zones) {
    if (!q.furnish) continue;
    const stock = STOCK[q.id], g = floors[q.z];
    // Something to search along the walls, near where the plan wants it.
    for (const [k, [x, y]] of [[q.x0 + 2, q.y0 + 1], [q.x1 - 2, q.y1 - 1], [q.x1 - 2, q.y0 + 1]].entries()) {
      let best = null; for (let i = q.x0 + 1; i < q.x1; i++) for (const j of [q.y0 + 1, q.y1 - 1]) if (g[j][i] === '.' && !keep[q.z].has(j * w + i)) { const d = Math.hypot(i - x, j - y); if (!best || d < best[2]) best = [i, j, d]; }
      if (best) { g[best[1]][best[0]] = stock[k]; clear(best[0], best[1], 1, q.z); if (q.id === 'canteen' || q.id === 'waiting' && !k) land.pantry.push([best[0], best[1]]); }
    }
    const wide = ['machine', 'rack'].includes(q.furnish) ? 3 : 2, deep = q.furnish === 'machine' ? 2 : 1;
    for (let y = q.y0 + 3; y <= q.y1 - 2 - deep; y += deep + 2) for (let x = q.x0 + 3; x <= q.x1 - 2 - wide; x += wide + 3)
      if (open(x - 1, y - 1, wide + 2, deep + 2, q.z)) { rect(x, y, wide, deep, (i, j) => g[j][i] = 'o'); fittings.push({ kind: q.furnish, x, y, w: wide, h: deep, z: q.z, venue: q.id }); }
  }
  // Between the cars: bogies on stands, cable drums, crates of parts. Nobody crosses the hall without something to stop behind.
  for (const [x, y, W, H] of [[20, 16, 3, 1], [44, 17, 2, 2], [71, 17, 3, 2], [84, 21, 2, 2], [22, 27, 2, 2], [17, 32, 2, 3], [54, 29, 2, 2], [54, 34, 3, 1], [85, 30, 2, 3], [45, 39, 2, 2], [50, 42, 3, 1], [82, 38, 2, 2], [32, 45, 3, 2], [50, 46, 2, 2], [66, 45, 3, 1], [79, 46, 2, 2]])
    if (open2(x + OFF, y + OFF, W, H)) { rect(x + OFF, y + OFF, W, H, (i, j) => floors[0][j][i] = 'o'); fittings.push({ kind: 'rack', x: x + OFF, y: y + OFF, w: W, h: H, z: 0, venue: 'hall' }); }
  for (const id of ['lost', 'workshop', 'canteen', 'dispatch']) { const q = zones.find((q) => q.id === id); land.sites.push({ x: (q.x0 + q.x1) >> 1, y: (q.y0 + q.y1) >> 1, name: q.name, type: 'shop' }); }
  land.entries = doors;
  const at = (id) => zones.find((q) => q.id === id), haunt = (id, name, up) => { const q = at(id); return { id, name, street: false, x0: q.x0, y0: q.y0, x1: q.x1, y1: q.y1, floors: up }; };
  return { ...meta, w, h, land, zones, marks, fittings, spawns, extracts, posts, basement: 2, contour: { area: N, runs: [] }, haunts: [haunt('dispatch', 'Dispatch', [0, 1]), haunt('workshop', 'Workshop', [0])], floors: floors.map((g) => g.map((r) => r.join(''))) };
}
