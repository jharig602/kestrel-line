/**
 * Walks every map the way a fussy visitor would, and lists what is wrong with it.
 *
 *   node tools/check-maps.mjs [map,map] [--root path/to/another/copy] [--long] [--fast] [--all] [--json file] [--pictures folder]
 *
 *   blocked    a room, box, start, exit or guard post nobody can get to, and stairs that lead nowhere
 *   solid      something the size of a building that nobody can go into
 *   one way    a room, floor, yard or building with a single door or stair: stand in it and nobody gets past
 *   stuck      a doorway, stair or box where one of the game's own bots, walking there, does not arrive
 *   bare       a stretch of a main route with nothing near that hides a person. Crates and trees do not: AI looks over them
 *   seen       a start in view of a guard post, another start or an exit, or with nothing to get behind
 *   empty      a building, or an upper floor, with nothing in it to search
 *
 * --long checks the long-raid maps, --fast leaves out the walking, --all prints everything instead of the worst few.
 * --pictures draws each floor with a ring round every problem. It changes nothing and needs nothing but Node.
 * It ends with exit code 1 if anything is blocked or stuck, so it can stand in a test run.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import { deflateSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const asked = !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const args = asked ? process.argv.slice(2) : [], flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; }, has = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const seed = Number(flag('--seed') ?? 7);
const root = resolve(flag('--root') || fileURLToPath(new URL('../', import.meta.url))), one = flag('--one'), json = flag('--json'), pictures = flag('--pictures'), long = has('--long'), fast = has('--fast'), every = has('--all');
if (long) globalThis.location = { search: '?scale=long' };
const im = (p) => import(pathToFileURL(resolve(root, p)));
const KINDS = { blocked: 'nobody can get there', solid: 'cannot be entered', 'one way': 'only one way in', stuck: 'AI does not get there', bare: 'nothing to hide behind', seen: 'badly placed start', empty: 'nothing to find' };
/** The numbers this goes by, in metres and square metres. */
const RULE = { room: 12, building: 20, solid: 5, near: 6, bare: 10, view: 45, cover: 9, wide: 5 };

if (asked && one) console.log(JSON.stringify(await inspect(one)));
else if (asked) {
  const { mapIds } = await im('shared/world/maps/index.js'), maps = args[0] ? args[0].split(',') : mapIds(), got = {}, jobs = [...maps];
  const work = async () => { for (let id; (id = jobs.shift());) await new Promise((done) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--one', id, '--seed', String(seed), '--root', root, ...(long ? ['--long'] : []), ...(fast ? ['--fast'] : []), ...(pictures ? ['--pictures', pictures] : [])], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = ''; p.stdout.on('data', (d) => { out += d; }); p.on('close', () => { try { got[id] = JSON.parse(out.trim().split('\n').pop()); } catch { console.error(`${id}: the check itself failed`); process.exitCode = 2; } done(); });
  }); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism() >> 1)) }, work));
  const list = maps.filter((id) => got[id]);
  console.table(Object.fromEntries(list.map((id) => [id, { size: got[id].size, buildings: got[id].buildings, doors: got[id].doors, walks: got[id].walks, ...Object.fromEntries(Object.keys(KINDS).map((k) => [k, k === 'stuck' && fast ? '-' : got[id].found.filter((f) => f.kind === k).length])) }])));
  for (const id of list) for (const [k, what] of Object.entries(KINDS)) {
    const l = got[id].found.filter((f) => f.kind === k); if (!l.length) continue;
    console.log(`\n${id} • ${k} • ${what}`);
    for (const f of every ? l : l.slice(0, 6)) console.log(`  ${f.x},${f.y}${f.z ? ` floor ${f.z}` : ''}  ${f.text}`);
    if (!every && l.length > 6) console.log(`  and ${l.length - 6} more (--all)`);
  }
  if (json) writeFileSync(json, JSON.stringify(got, null, 1));
  if (list.some((id) => got[id].found.some((f) => f.kind === 'blocked' || f.kind === 'stuck'))) process.exitCode ||= 1;
}

/** Everything there is to say about one map. `before` may spoil it first, `after` once the routes are worked out: that is how test/mapCheck.mjs knows this notices. */
export async function inspect(one, { before = null, after = null, raidSeed = seed } = {}) {
  const M = await im('shared/world/maps/index.js'), F = await im('shared/world/floors.js'), N = await im('shared/world/nav.js'), { MAT, isOpaque, isSolid } = await im('shared/sim/materials.js'), { DECK } = await im('shared/sim/deck.js'), { crossFloorSight } = await im('shared/sim/portal.js');
  const map = M.loadMap(one); before?.(map, MAT);
  const nav = N.navFor(map), { w, h, n, walk, main } = nav, total = walk.length, found = [];
  const at = (i) => { const z = Math.floor(i / n), k = i - z * n; return { x: k % w, y: Math.floor(k / w), z }; }, mat = (i) => { const z = Math.floor(i / n); return map.floors[z].walls.cells[i - z * n]; };
  const where = (p) => F.zoneAt(map, p.x + 0.5, p.y + 0.5, p.z || 0)?.name || 'outside', gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), steps = [1, -1, w, -w];
  const report = (kind, p, text, size = 0) => found.push({ kind, x: Math.floor(p.x), y: Math.floor(p.y), z: p.z || 0, text, size });
  const inside = new Uint8Array(total);
  for (let i = 0; i < total; i++) { const z = Math.floor(i / n), f = map.floors[z], k = i - z * n; inside[i] = z === map.basement ? 1 : z ? (f.roofed?.[k] ? 0 : 1) : f.openAir?.[k] || ['snow', 'road', 'rock'].includes(F.SURFACES[f.surface[k]]) ? 0 : 1; }

  // ---- doors: a gap of up to four metres in a line of wall, wherever a roof begins, and stairs
  const barrier = new Uint8Array(total), door = new Int32Array(total).fill(-1), region = new Int32Array(total).fill(-1);
  for (let i = 0; i < total; i++) { const m = mat(i); barrier[i] = isSolid(m) && ![MAT.LOW, MAT.TALL, MAT.TREE, MAT.VOID].includes(m) ? 1 : 0; }
  const mark = new Uint8Array(total);
  for (let i = 0; i < total; i++) if (barrier[i]) for (const d of [1, w]) {
    const side = d === 1 ? w : 1; let k = 1; while (k <= 5 && !barrier[i + k * d] && i + k * d < total) k++;
    if (k < 2 || k > 5 || !(barrier[i - d] || barrier[i + (k + 1) * d])) continue;
    for (let j = i + d; j < i + k * d; j += d) if (main[j] && !barrier[j - side] && !barrier[j + side]) mark[j] = 1;
  }
  for (let i = 0; i < total; i++) if (main[i] && (nav.stair[i] || inside[i] && i < n && steps.some((d) => main[i + d] && !inside[i + d]))) mark[i] = 2;
  const doors = [];
  for (let i = 0; i < total; i++) if (mark[i] && door[i] < 0) {
    const id = doors.length, tiles = [i]; door[i] = id;
    for (const j of tiles) { for (const d of steps) if (mark[j + d] && main[j + d] && door[j + d] < 0) { door[j + d] = id; tiles.push(j + d); } const up = nav.links.get(j); if (up !== undefined && main[up] && door[up] < 0) { door[up] = id; mark[up] = 2; tiles.push(up); } }
    doors.push({ tiles, stairs: tiles.some((j) => nav.stair[j]), to: new Set() });
  }
  const rooms = [];
  for (let i = 0; i < total; i++) if (main[i] && door[i] < 0 && region[i] < 0) {
    const id = rooms.length, tiles = [i]; region[i] = id; const room = { size: 0, inside: 0, at: i, doors: new Set() };
    for (const j of tiles) { room.inside += inside[j]; for (const d of steps) { const k = j + d; if (!main[k]) continue; if (door[k] >= 0) { room.doors.add(door[k]); doors[door[k]].to.add(id); } else if (region[k] < 0) { region[k] = id; tiles.push(k); } } }
    room.size = tiles.length; room.at = tiles[tiles.length >> 1]; rooms.push(room);
  }

  // ---- close each door in turn: whatever cannot be reached any more had only that one
  const R = rooms.length, order = new Int32Array(R + doors.length), low = new Int32Array(R + doors.length), weight = new Float64Array(R + doors.length), roofed = new Float64Array(R + doors.length), start = map.spawns.map((s) => region[N.snap(nav, s.x, s.y, s.z || 0, 4)]).filter((r) => r >= 0).sort((a, b) => rooms[b].size - rooms[a].size)[0];
  const next = (v) => (v < R ? [...rooms[v].doors].map((d) => d + R) : [...doors[v - R].to]);
  let clock = 0; const stack = [{ v: start, from: -1, next: next(start), k: 0 }], alone = []; order[start] = low[start] = ++clock;
  while (stack.length) {
    const s = stack.at(-1), v = s.v;
    if (s.k < s.next.length) { const u = s.next[s.k++]; if (u === s.from) continue; if (order[u]) low[v] = Math.min(low[v], order[u]); else { order[u] = low[u] = ++clock; stack.push({ v: u, from: v, next: next(u), k: 0 }); } continue; }
    stack.pop(); if (v < R) { weight[v] += rooms[v].size; roofed[v] += rooms[v].inside; }
    const p = stack.at(-1)?.v; if (p === undefined) break;
    low[p] = Math.min(low[p], low[v]); weight[p] += weight[v]; roofed[p] += roofed[v];
    if (p >= R && low[v] >= order[p] && weight[v] >= RULE.room) alone.push({ door: doors[p - R], room: rooms[v], id: v, size: weight[v], roof: roofed[v] / weight[v], from: rooms[stack.at(-2).v] });
  }
  /** The separate places where a room meets those doors. Two doors onto one corridor are two ways in, and an open side is not a door. */
  const mouths = (a) => {
    const touch = new Set(a.door.tiles.filter((j) => steps.some((d) => region[j + d] === a.id))), out = [];
    for (const j of touch) { touch.delete(j); const l = [j]; for (const q of l) for (const d of [...steps, w + 1, w - 1, 1 - w, -1 - w]) if (touch.delete(q + d)) l.push(q + d); out.push(l.length); }
    return out;
  };
  for (const a of alone) {
    const m = mouths(a); if (m.length > 1 || m[0] > RULE.wide) continue;
    const d = at(a.door.tiles[0]), what = a.door.stairs ? 'one stair to' : a.roof > 0.6 ? (a.from.inside < a.from.size / 2 ? 'the only way into the building' : 'one door to a room') : 'one gate to a yard or area';
    report('one way', d, `${what}, ${Math.round(a.size)} m²: ${where(at(a.room.at))}`, a.size);
  }

  // ---- what nobody can get to
  const lost = new Uint8Array(total);
  for (let i = 0; i < total; i++) if (walk[i] && !main[i] && inside[i] && !lost[i] && !map.floors[Math.floor(i / n)].walls.border?.[i % n]) {
    const tiles = [i]; lost[i] = 1; for (const j of tiles) for (const d of steps) if (walk[j + d] && !main[j + d] && !lost[j + d]) { lost[j + d] = 1; tiles.push(j + d); }
    if (tiles.length >= 6) report('blocked', at(tiles[tiles.length >> 1]), `${tiles.length} m² closed off: ${where(at(tiles[0]))}`, tiles.length);
  }
  const reach = (p, r) => { let best = -1, bd = r; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const i = N.indexOf(nav, p.x + x, p.y + y, p.z || 0), q = main[i] ? N.pointOf(nav, i) : null; if (q && gap(q, p) < bd) { bd = gap(q, p); best = i; } } return best; };
  for (const c of map.containers) if (reach(c, 1.6) < 0) report('blocked', c, `${c.name} cannot be reached: ${where(c)}`);
  for (const [what, l] of [['start', map.spawns], ['exit', map.extracts], ['guard post', map.posts]]) for (const p of l) if (reach(p, 2.3) < 0) report('blocked', p, `${what} ${p.name || p.id || ''} cannot be reached: ${where(p)}`);
  for (let i = 0; i < total; i++) if (walk[i] && nav.stair[i] && !walk[nav.links.get(i)]) report('blocked', at(i), `the stair ${nav.stair[i] > 0 ? 'up' : 'down'} ends in a wall: ${where(at(i))}`);
  for (const [z, f] of map.floors.entries()) if (z && f.deck.some((d) => d !== DECK.NONE) && !main.subarray(z * n, z * n + n).some(Boolean)) report('blocked', { x: 0, y: 0, z }, `nobody can get to floor ${z} at all`);

  // ---- buildings with no inside
  const block = new Uint8Array(n), made = [MAT.CONCRETE, MAT.BRICK, MAT.SHEET, MAT.PLYWOOD], cells = map.grid.cells;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let all = 1; for (let b = -1; b <= 1 && all; b++) for (let a = -1; a <= 1; a++) if (!made.includes(cells[(y + b) * w + x + a])) { all = 0; break; } block[y * w + x] = all; }
  for (let i = 0; i < n; i++) if (block[i] === 1) {
    const tiles = [i]; block[i] = 2; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (const j of tiles) { const p = at(j); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); for (const d of steps) if (block[j + d] === 1) { block[j + d] = 2; tiles.push(j + d); } }
    const wide = x1 - x0 + 3, deep = y1 - y0 + 3; if (wide >= RULE.solid && deep >= RULE.solid && tiles.length >= 9) report('solid', { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, `${wide}×${deep} m, solid all through: ${where({ x: (x0 + x1) >> 1, y: (y0 + y1) >> 1 })}`, wide * deep);
  }

  // ---- buildings and upper floors with nothing in them
  let buildings = 0; const house = new Int32Array(total).fill(-1);
  for (let i = 0; i < total; i++) if (main[i] && inside[i] && house[i] < 0) {
    const tiles = [i]; house[i] = buildings; for (const j of tiles) for (const d of steps) if (main[j + d] && inside[j + d] && house[j + d] < 0) { house[j + d] = buildings; tiles.push(j + d); }
    if (tiles.length < RULE.building) continue;
    const z = Math.floor(i / n); if (!z) buildings++;
    if (!map.containers.some((c) => c.z === z && [0, ...steps, w + 1, w - 1, 1 - w, -1 - w].some((d) => { const k = N.indexOf(nav, c.x, c.y, c.z) + d; return main[k] && inside[k] && tiles.includes(k); }))) report('empty', at(tiles[tiles.length >> 1]), `${tiles.length} m² and nothing to search: ${where(at(tiles[tiles.length >> 1]))}`, tiles.length);
  }

  // ---- hiding places along the ways people go, and what a start looks out on
  const hides = (p, r) => { let best = Infinity; const c = map.floors[p.z || 0].walls.cells; for (let y = Math.max(0, Math.floor(p.y - r)); y <= Math.min(h - 1, p.y + r); y++) for (let x = Math.max(0, Math.floor(p.x - r)); x <= Math.min(w - 1, p.x + r); x++) if (isOpaque(c[y * w + x])) best = Math.min(best, gap(p, { x: x + 0.5, y: y + 0.5 })); return best <= r ? best : Infinity; };
  const crate = (p) => { const c = map.floors[p.z || 0].walls.cells; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (c[(Math.floor(p.y) + y) * w + Math.floor(p.x) + x] === MAT.LOW) return true; return false; };
  const known = new Map(), spare = (p) => { const i = N.indexOf(nav, p.x, p.y, p.z); if (!known.has(i)) known.set(i, hides(p, RULE.cover)); return known.get(i); };
  const places = map.zones.filter((q) => q.name && !(q.z || 0)).map((q) => N.snap(nav, (q.x0 + q.x1 + 1) / 2, (q.y0 + q.y1 + 1) / 2, 0, 6)).filter((i) => i >= 0).map((i) => N.pointOf(nav, i)), ends = [...map.extracts.filter((e) => !(e.z || 0)), ...places], bare = [];
  for (const s of map.spawns) for (const e of [...ends].sort((a, b) => gap(a, s) - gap(b, s)).filter((_, k) => k % 3 === 0).slice(0, long ? 8 : 14)) {
    let run = []; const path = N.findPath(nav, { x: s.x, y: s.y, z: s.z || 0 }, { x: e.x, y: e.y, z: e.z || 0 }) || [];
    for (const p of [...path, null]) if (p && spare(p) > RULE.near) run.push(p); else { if (run.length >= RULE.bare) bare.push(run); run = []; }
  }
  bare.sort((a, b) => b.length - a.length); const told = [];
  for (const run of bare) { const mid = run[run.length >> 1]; if (run.filter((p) => told.some((q) => q.z === p.z && gap(p, q) < 6)).length > run.length / 2) continue; told.push(...run); const crates = run.filter(crate).length / run.length; report('bare', mid, `${run.length} m in the open${crates > 0.6 ? ', with only waist-high things to crouch behind' : ''}: ${where(mid)}`, run.length); }
  const { exitsFor } = await im('server/raid.js');
  const look = (p) => ({ x: p.x, y: p.y, z: p.z || 0 }), sees = (a, b) => gap(a, b) < RULE.view && crossFloorSight(map.floors, look(a), look(b));
  for (const [k, s] of map.spawns.entries()) {
    const r = s.radius || 0, spot = [s, ...Array.from({ length: 8 }, (_, a) => ({ x: s.x + Math.cos(a * Math.PI / 4) * r * 0.8, y: s.y + Math.sin(a * Math.PI / 4) * r * 0.8, z: s.z }))].filter((p) => main[N.indexOf(nav, p.x, p.y, p.z || 0)]), name = `start ${s.name || s.id || k + 1}`;
    for (const [what, l] of [['guard post', map.posts], ['exit', exitsFor(map, s.x, s.y)], ['another start', map.spawns.filter((q) => q !== s)]]) for (const q of l) { const m = spot.filter((p) => sees(q, p)).length; if (m && gap(s, q) > r) report('seen', s, `${name} is in view of ${what} ${q.name || q.id || ''} ${Math.round(gap(s, q))} m away (${Math.round(100 * m / spot.length)}% of it)`, what === 'guard post' ? 999 : 100 - gap(s, q)); }
    if (spot.length && spot.every((p) => hides({ ...p, z: p.z || 0 }, RULE.cover) === Infinity)) report('seen', s, `${name} has nothing to get behind within ${RULE.cover} m`, 500);
  }

  // ---- and then somebody walks it
  let walks = 0;
  if (!fast) {
    after?.(map, MAT, { doors, at, w });
    const S = await im('server/raid.js'), raid = S.createRaid(one, raidSeed, { populate: true }); S.tickRaid(raid);
    const bot = raid.bots.find((b) => b.kind === 'contractor') || raid.bots[0], a = bot.actor, left = raid.world.ticksLeft;
    for (const o of [...raid.bots]) if (o !== bot) raid.world.actors.delete(o.actor.id);
    raid.bots.length = 0; raid.bots.push(bot); raid.ground.clear(); raid.nextWave = 0; raid.queue = raid.incident = null; Object.assign(bot, { section: null, leader: null, squad: null, home: null, leaving: null, leaveAt: Infinity }); raid.squads.clear?.();
    const back = (i, far) => { const seen = new Map([[i, 0]]); let last = i; for (const [j, d] of seen) { last = j; if (d >= far) break; for (const s of steps) if (main[j + s] && !seen.has(j + s) && door[j + s] < 0) seen.set(j + s, d + 1); } return last; };
    const try_ = (from, to) => {
      const p = N.pointOf(nav, from), q = N.pointOf(nav, to), path = N.findPath(nav, p, q); if (!path) return p;
      Object.assign(a, { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, food: 100, water: 100 }); Object.assign(bot, { path, step: 0, goal: q, state: 'walk', stuck: 0, target: null, seen: null, errand: null, until: 1e9, job: null, looting: null, lastX: -9, lastY: -9 });
      // A flight is a single graph edge but four metres of slow walking.
      // Budget the actual run, keeping the same arrival and failure conditions.
      let ticks = path.length * 18 + 120;
      for (let i = 0; i < path.length; i++) {
        const prev = i ? path[i - 1] : p;
        if (path[i].z !== prev.z) ticks += Math.ceil(gap(prev, path[i]) * 36);
      }
      for (let k = ticks; k > 0; k--) { raid.world.ticksLeft = left; S.tickRaid(raid); if (a.z === q.z && gap(a, q) < 0.9) return null; if (!bot.path) break; }
      return { x: a.x, y: a.y, z: a.z };
    };
    const walked = (from, to, text) => { if (from === to || from < 0 || to < 0) return; walks++; const s = try_(from, to); if (!s || !try_(back(from, 1), to)) return; report('stuck', s, text); };
    for (const d of doors) {
      const sides = [...d.to].slice(0, 5).map((r) => { const j = d.tiles.find((q) => steps.some((s) => region[q + s] === r)); return back(j + steps.find((s) => region[j + s] === r), 3); });
      for (let k = 1; k < sides.length; k++) { const t = `${d.stairs ? 'the stairs' : 'the doorway'}: ${where(at(d.tiles[0]))}`; walked(sides[0], sides[k], t); walked(sides[k], sides[0], t); }
    }
    // Exact multi-storey regression trips. Door grouping can select
    // different landings, so also probe these without the offset retry.
    const trip = { relay:[111,61,'Broadcast Hall'], quarry:[165,31,'Crusher Head'] }[one];
    if (trip && map.land?.entries) {
      const [x,y,name]=trip, low=y*w+x, high=low+3*n;
      for (const [from,to] of [[low,high],[high,low]]) {
        walks++;
        const stopped=try_(from,to);
        if(stopped)report('stuck',stopped,'full stair route: '+name);
      }
    }
    for (const c of map.containers) { const i = reach(c, 1.6); if (i >= 0) walked(back(i, 8), i, `on the way to a ${c.name}: ${where(c)}`); }
  }
  found.sort((a, b) => b.size - a.size);
  if (pictures) draw();
  return { size: `${w}×${h}`, buildings, doors: doors.length, walks, found };

  function draw() {
    const S = Math.max(1, Math.min(6, Math.floor(2200 / w))), RING = { blocked: [255, 40, 40], stuck: [255, 40, 200], solid: [255, 140, 0], 'one way': [255, 220, 40], bare: [80, 200, 255], seen: [190, 120, 255], empty: [170, 170, 170] };
    mkdirSync(pictures, { recursive: true });
    for (const [z, f] of map.floors.entries()) {
      const W = w * S, H = h * S, px = Buffer.alloc((W * 3 + 1) * H), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) px.set(c, y * (W * 3 + 1) + 1 + x * 3); };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = z * n + y * w + x, m = f.walls.cells[y * w + x], c = nav.stair[i] ? [70, 220, 120] : door[i] >= 0 ? [120, 150, 110] : m === MAT.VOID ? [12, 14, 20] : m === MAT.LOW ? [120, 95, 60] : m === MAT.TREE ? [40, 80, 50] : isSolid(m) ? [205, 200, 190] : inside[i] ? [66, 74, 92] : [38, 46, 44];
        for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) put(x * S + a, y * S + b, c);
      }
      const ring = (p, r, c) => { for (let t = 0; t < 6.29; t += 0.5 / r) for (const q of [r, r + 1]) put(Math.round((p.x + 0.5) * S + Math.cos(t) * q), Math.round((p.y + 0.5) * S + Math.sin(t) * q), c); };
      for (const s of map.spawns) if ((s.z || 0) === z) ring({ x: s.x - 0.5, y: s.y - 0.5 }, S, [255, 255, 255]);
      for (const p of found) if (p.z === z) ring(p, S * 2 + 2, RING[p.kind]);
      const table = Array.from({ length: 256 }, (_, k) => { for (let b = 0; b < 8; b++) k = k & 1 ? 0xedb88320 ^ (k >>> 1) : k >>> 1; return k >>> 0; });
      const part = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), o = Buffer.alloc(b.length + 8); let c = ~0; for (const v of b) c = table[(c ^ v) & 255] ^ (c >>> 8); o.writeUInt32BE(data.length, 0); b.copy(o, 4); o.writeUInt32BE(~c >>> 0, b.length + 4); return o; };
      const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head.set([8, 2, 0, 0, 0], 8);
      writeFileSync(resolve(pictures, `${one}-${z === map.basement ? 'below' : z}.png`), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(px)), part('IEND', Buffer.alloc(0))]));
    }
  }
}
