/**
 * Gunfights under a stopwatch: the real enemies and the real server, one thing changed at a time.
 *
 *   node tools/duels.mjs range [n=40] [--root copy] [--by scav,contractor,guard,boss,hire,player] [--at 3,5,10,15,20,30,40]
 *                        [--pose stand,crouch,prone,move,lean] [--armour none,mid,late] [--map checkpoint] [--json]
 *   node tools/duels.mjs meet  [n=40] [--root copy] [--sides contractor3:scav2,...] [--map ...] [--at 12,25]
 *
 * range: an empty field. The shooter is one of the enemies with whatever they came with, kept where they stand, and the
 * target is a player who does nothing about it. `player` is a script with a person's hands (HUMAN in playtest.mjs) and a
 * Line Carbine, aiming at the chest or, with --head, at the head. --ammo 545-ap puts other rounds in it. Seconds are from the moment there is somebody to be seen.
 * meet: two lots of people put down on the map in sight of each other and left to it. A side is a kind and how many.
 *
 * --root measures another copy of the game with the same yardstick.
 */
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2), flag = (n, or) => { const i = args.indexOf(n); return i < 0 ? or : args.splice(i, 2)[1]; }, bare = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const root = resolve(flag('--root', fileURLToPath(new URL('../', import.meta.url)))), im = (p) => import(pathToFileURL(resolve(root, p)));
const json = bare('--json'), atHead = bare('--head'), ammo = flag('--ammo', null), from = Number(flag('--from', 1)), map = flag('--map', 'checkpoint'), list = (n, or) => flag(n, or).split(',');
const kinds = list('--by', 'scav,contractor,guard,boss,hire,player'), poses = list('--pose', 'stand'), armours = list('--armour', 'mid'), ranges = flag('--at', null)?.split(',').map(Number), sides = list('--sides', 'contractor3:contractor3');
const mode = args[0] || 'range', N = Number(args[1]) || 40, say = console.log; console.log = () => {};
const R = await im('server/raid.js'), T = await im('shared/tuning.js'), P = await im('server/profiles.js'), G = await im('shared/items/registry.js'), I = await im('shared/items/inventory.js'), V = await im('shared/sim/vision.js'), NAV = await im('server/ai/nav.js'), { BTN } = await im('shared/sim/commands.js'), { STANCE } = await im('shared/sim/actor.js'), W = await im('shared/items/weapons.js');
const AN = await im('shared/sim/anatomy.js').catch(() => null);
const dt = T.SIM.DT, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const mid = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, mean = (a) => (a.length ? a.reduce((n, x) => n + x, 0) / a.length : null), r2 = (x) => (x === null ? '-' : +x.toFixed(2)), pc = (n, of) => (of ? Math.round(100 * n / of) : null);
const WEAR = { none: [], early: ['rig-canvas', 'helm-liner'], mid: ['rig-quartermaster', 'helm-signals'], late: ['rig-revetment', 'helm-breaker'] };
const conn = (id) => ({ id, rtt: 0, send() {}, close() {} });
function person(raid, id, wear, squad) {
  const inv = P.newProfile('x').inv; inv.equip.body = inv.equip.helmet = null;
  for (const k of WEAR[wear]) I.stow({ inv }, G.makeItem(k, { condition: 1 }));
  return R.joinRaid(raid, conn(id), `p${id}`, { inv, ...(squad ? { squad } : {}) });
}
const HEAD = new Set(['head', 'neck']), BODYMASS = new Set(['thorax', 'stomach']);

/** One shooter, one target, and what came of it. */
function shoot(kind, d, pose, wear, seed) {
  // A boss is not in every raid. Look until there is one.
  let raid, bot = null, tries = 0;
  do { raid = R.createRaid(map, (seed + tries * 1000) * 389, { populate: true, startMinute: 720 }); R.tickRaid(raid); bot = raid.bots.find((b) => b.kind === kind); } while (!bot && ['guard', 'boss', 'scav', 'contractor'].includes(kind) && ++tries < 25);
  const p = person(raid, 1, wear), a = p.actor, m = raid.map, f = m.floors[0], cy = Math.floor(m.h / 2) + 0.5, cx = 40.5;
  if (kind === 'hire') bot = R.hire(raid, p, { level: 6 });
  let gunner = bot?.actor, script = null;
  if (kind === 'player') { script = person(raid, 2, 'mid'); gunner = script.actor; gunner.weapon.mag = 20; if (ammo) gunner.weapon.ammoId = ammo; }
  if (!gunner) return null;
  // An empty, level field.
  f.walls.cells.fill(0); m.land = null; m.doors &&= []; m.heights = m.grades = null; for (const k of ['smoke', 'fires', 'hides', 'bushes']) if (Array.isArray(raid[k])) raid[k] = [];
  raid.bots = bot ? [bot] : []; for (const [id, q] of raid.world.actors) if (q !== a && q !== gunner) raid.world.actors.delete(id);
  // Whoever works for a player shoots at a stranger, not at the one who pays them.
  if (kind === 'hire') { const boss = person(raid, 3, 'mid'); bot.employer = bot.hiredBy = boss; bot.squad = gunner.squad = boss.side; raid.squads.delete(gunner.id); bot.order = { hold: { x: cx, y: cy, z: 0 }, quiet: false }; Object.assign(boss.actor, { x: cx - 6, y: cy + 14, z: 0 }); }
  raid.queue = null; raid.nextWave = 1e9;
  const side = pose === 'lean' ? 1 : 0, home = { x: cx + d, y: cy };
  if (side) { const c = Math.floor(home.x - 1), r = Math.floor(cy); for (let k = 0; k < 4; k++) f.walls.cells[(r - k) * f.walls.w + c] = 3; home.y = r + 0.88; home.x = c + 1.42; }
  if (bot) { Object.assign(bot, { path: null, state: 'listen', until: 1e9, glanceAt: 1e9, target: null, seen: null, errand: null, job: null, home: null, leader: null, section: null, beat: null }); bot.skill = { ...bot.skill, cover: 0, craft: 0, nerve: 1 }; bot.notice.clear(); }
  p.startTick = -9999; if (script) script.startTick = -9999;
  const out = { shots: 0, hits: 0, parts: {}, first: null, hit: null, dead: null, open: 0, stops: 0, opened: false }; let gone = 0, seq = 0, run = 0, pause = 0, onT = 0, held = false, wob = seed, tick0 = raid.world.tick;
  const was = raid.onHit; raid.onHit = (t, q, rec, dir) => { if (t === a && q.ownerId === gunner.id) { out.hits++; out.parts[rec.part] = (out.parts[rec.part] || 0) + 1; if (rec.blocked) out.stops++; out.hit ??= gone; } return was(t, q, rec, dir); };
  for (let k = 0; k < 30 * 25 && a.alive && a.health.alive; k++, gone += dt) {
    Object.assign(gunner, { x: cx, y: cy, z: 0, vx: 0, vy: 0, stance: STANCE.STAND }); if (k === 0) gunner.aim = 0;
    for (const q of Object.values(gunner.health.parts)) { q.hp = q.max; q.bleed = 0; }
    if (pose !== 'move') Object.assign(a, { x: home.x, y: home.y, z: 0, vx: 0, vy: 0 }); else { a.x = home.x; if (k === 0) Object.assign(a, { y: home.y, z: 0 }); }
    const sway = pose === 'move' ? (Math.floor(gone / 1.6) % 2 ? 1 : -1) : 0;
    R.acceptCommands(raid, p.conn, [{ seq: ++seq, mx: 0, my: sway, aim: Math.PI, pitch: 0, buttons: pose === 'crouch' ? BTN.CROUCH : pose === 'prone' ? BTN.PRONE : pose === 'lean' ? BTN.ADS : 0 }]);
    if (script) {
      const w = gunner.weapon; w.jam = 0; if (ammo) { w.mag = 20; w.ammoId = ammo; } /* the same rounds all the way */ const seen = V.visibilityOf(m, gunner, a) === V.SEEN.SEEN; onT = seen ? onT + dt : 0; wob += dt * 2.6; pause -= dt;
      const off = 0.028 * (1 + 2.6 * Math.exp(-Math.max(0, onT - 0.3) / 0.6) + Math.hypot(a.vx, a.vy) * 0.15), e = (Math.sin(wob) + Math.sin(wob * 2.7 + 1)) * 0.62 * off;
      let aim = Math.atan2(a.y - gunner.y, a.x - gunner.x), pitch = 0; if (AN) { const q = AN.anatomy(m, a).find((x) => x.part === (atHead ? 'head' : 'thorax')), at = AN.between(q.start, q.end, 0.5); aim = Math.atan2(at[1] - gunner.y, at[0] - gunner.x); pitch = AN.incline(m, gunner, ...at) + (Math.sin(wob * 1.61) + Math.sin(wob * 2.19 + 2)) * 0.62 * Math.min(off, 0.3 / d); }
      let b = BTN.ADS; if (seen && onT > 0.3 && pause <= 0 && !held) { b |= BTN.FIRE; held = true; if (++run >= 3) { run = 0; pause = 0.25; } } else held = false; if (w.mag === 0) b = BTN.RELOAD;
      R.acceptCommands(raid, script.conn, [{ seq, mx: 0, my: 0, aim: aim + e, pitch, buttons: b }]);
    } else { bot.path = null; bot.look = 0; if (!bot.target && bot.state !== 'listen') { bot.state = 'listen'; bot.until = 1e9; } }
    R.tickRaid(raid);
    if (gunner.weapon?.justFired) { out.shots += 1; if (out.first === null) out.first = gone; }
  }
  if (!a.health.alive || !a.alive) { out.dead = gone; out.by = a.killer?.part; out.open = out.hits <= 1 ? 1 : 0; out.quick = out.first !== null && gone - out.first < 1 ? 1 : 0; }
  return out;
}

/** Two lots of people in sight of each other, on the map as it is. */
function meet(sideA, sideB, d, seed) {
  const raid = R.createRaid(map, seed * 389, { populate: true }); R.tickRaid(raid); const nav = NAV.navFor(raid.map), pick = (s) => { const [, k, n] = s.match(/^(\D+)(\d+)$/); return { kind: k, n: +n }; };
  const A = pick(sideA), B = pick(sideB), taken = new Set(), p = person(raid, 1, 'mid', 'us'); p.startTick = -9999;
  const lot = (q, name) => { if (q.kind === 'hire') return Array.from({ length: q.n }, () => R.hire(raid, p, { level: 6 })).filter(Boolean); const g = raid.bots.filter((b) => b.kind === q.kind && !taken.has(b)).slice(0, q.n); for (const b of g) { taken.add(b); Object.assign(b, { squad: name, leader: b === g[0] ? null : g[0], home: null, section: null, beat: null, path: null, state: 'idle', until: 0 }); b.actor.squad = name; b.truce?.clear?.(); } return g; };
  const a = lot(A, 'sA'), b = lot(B, 'sB'); if (a.length < A.n || b.length < B.n) return null;
  let at = null, to = null; for (let k = 0; k < 3000 && !to; k++) { const q = NAV.randomPoint(nav, raid.rng, { near: { x: raid.map.w / 2, y: raid.map.h / 2, z: 0 }, range: raid.map.w / 2 }); if (!q || q.z) continue; for (let j = 0; j < 12; j++) { const s = NAV.randomPoint(nav, raid.rng, { near: q, range: d + 2 }); if (s && s.z === 0 && Math.abs(gap(s, q) - d) < 2.5 && V.visibilityOf(raid.map, { ...a[0].actor, ...q, aim: Math.atan2(s.y - q.y, s.x - q.x) }, { ...b[0].actor, ...s }) === V.SEEN.SEEN) { at = q; to = s; break; } } }
  if (!to) return null;
  const all = new Set([...a, ...b]); raid.bots = [...all]; for (const [id, q] of raid.world.actors) if (![...all].some((x) => x.actor === q) && q !== p.actor) raid.world.actors.delete(id);
  Object.assign(p.actor, { x: 2, y: 2, z: 0 }); if (A.kind !== 'hire' && B.kind !== 'hire') p.actor.alive = false;
  for (const [g, o] of [[a, at], [b, to]]) for (const x of g) { const q = NAV.randomPoint(nav, raid.rng, { near: o, range: 3 }) || o; Object.assign(x.actor, { x: q.x, y: q.y, z: q.z }); const e = o === at ? to : at; x.actor.aim = x.look = Math.atan2(e.y - q.y, e.x - q.x); if (x.employer) x.order.hold = { x: q.x, y: q.y, z: q.z }; }
  const out = { shots: 0, hits: 0, head: 0, ttk: [], dead: [0, 0], opening: 0, t: null, parts: {}, from: null, last: null }, first = new Map(), was = raid.recordHit; let t = 0;
  const seen = new Set(), up = (g) => g.filter((x) => x.actor.alive && !x.actor.health.down && x.actor.health.alive).length;
  for (let k = 0; k < 30 * 180 && up(a) && up(b); k++, t += dt) {
    p.actor.health.alive && Object.values(p.actor.health.parts).forEach((q) => { q.hp = q.max; });
    R.tickRaid(raid); for (const x of all) if (x.actor.weapon?.justFired) { out.shots++; out.from ??= t; out.last = t; }
    for (const e of raid.events) if (e.targetId !== undefined && !seen.has(e)) { seen.add(e); const part = PARTS[e.part]; out.hits++; out.parts[part] = (out.parts[part] || 0) + 1; if (HEAD.has(part)) out.head++; if (!first.has(e.targetId)) first.set(e.targetId, t); if (e.killed) { out.ttk.push(t - first.get(e.targetId)); if (t - first.get(e.targetId) < 0.05) out.opening++; } }
  }
  out.dead = [a.length - up(a), b.length - up(b)]; out.won = up(a) && !up(b) ? 'A' : up(b) && !up(a) ? 'B' : null; out.t = out.from === null ? null : out.last - out.from; return out;
}
const { PARTS } = await im('shared/items/body.js');
const rows = [];
if (mode === 'range') for (const kind of kinds) for (const pose of poses) for (const wear of armours) for (const d of ranges || [3, 5, 10, 15, 20, 30, 40]) {
  const all = []; for (let s = from; s < from + N; s++) { const q = shoot(kind, d, pose, wear, s); if (q) all.push(q); }
  const shots = all.reduce((n, q) => n + q.shots, 0), hits = all.reduce((n, q) => n + q.hits, 0), dead = all.filter((q) => q.dead !== null), parts = {}; for (const q of all) for (const [k, v] of Object.entries(q.parts)) parts[k] = (parts[k] || 0) + v;
  const share = (set) => pc(Object.entries(parts).reduce((n, [k, v]) => n + (set.has(k) ? v : 0), 0), hits);
  rows.push({ kind, pose, wear, m: d, n: all.length, fired: all.filter((q) => q.shots).length, 'hit%': pc(hits, shots), 'head%': pc((parts.head || 0) + (parts.neck || 0), hits), 'chest%': share(BODYMASS), 'arm%': pc(Object.entries(parts).reduce((n, [k, v]) => n + (/Shoulder|Arm|Hand|Forearm/.test(k) ? v : 0), 0), hits), 'leg%': pc(Object.entries(parts).reduce((n, [k, v]) => n + (/Thigh|Calf|Foot/.test(k) ? v : 0), 0), hits), 'first shot': r2(mid(all.filter((q) => q.first !== null).map((q) => q.first))), 'first hit': r2(mid(all.filter((q) => q.hit !== null).map((q) => q.hit))), 'dead%': pc(dead.length, all.length), 'kill mid': r2(mid(dead.map((q) => q.dead - q.first))), 'kill mean': r2(mean(dead.map((q) => q.dead - q.first))), 'one hit%': pc(all.filter((q) => q.open).length, all.length), '<1 s%': pc(all.filter((q) => q.quick).length, all.length), 'by head%': pc(dead.filter((q) => HEAD.has(q.by)).length, dead.length), parts });
}
else for (const s of sides) for (const d of ranges || [12, 25]) {
  const [A, B] = s.split(':'), all = []; for (let k = from; k < from + N; k++) { const q = meet(A, B, d, k); if (q && q.from !== null) all.push(q); }
  const shots = all.reduce((n, q) => n + q.shots, 0), hits = all.reduce((n, q) => n + q.hits, 0), ttk = all.flatMap((q) => q.ttk), n = all.length, time = all.map((q) => q.t);
  rows.push({ side: s, m: d, n, 'A won%': pc(all.filter((q) => q.won === 'A').length, n), 'B won%': pc(all.filter((q) => q.won === 'B').length, n), 'mid s': r2(mid(time)), 'mean s': r2(mean(time)), 'hit%': pc(hits, shots), 'head%': pc(all.reduce((x, q) => x + q.head, 0), hits), 'hit to dead mid': r2(mid(ttk)), 'one hit kills%': pc(all.reduce((x, q) => x + q.opening, 0), ttk.length), 'lost A': r2(mean(all.map((q) => q.dead[0]))), 'lost B': r2(mean(all.map((q) => q.dead[1]))) });
}
console.log = say; if (json) say(JSON.stringify(rows)); else console.table(rows.map(({ parts, ...q }) => q)); process.exit(0);
