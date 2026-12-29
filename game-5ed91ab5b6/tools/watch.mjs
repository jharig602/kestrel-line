/**
 * What people do all raid, and how much of it no person would.
 *
 *   node tools/watch.mjs [raids=2] [--root copy] [--map checkpoint] [--minutes 12]     one map, one process
 *
 * Nobody plays. Every contractor and local is followed second by second. Shares are of time alive and on their feet, counts
 * are per person per ten minutes.
 */
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const args = process.argv.slice(2), flag = (n, or) => { const i = args.indexOf(n); return i < 0 ? or : args.splice(i, 2)[1]; };
const root = resolve(flag('--root', fileURLToPath(new URL('../', import.meta.url)))), im = (p) => import(pathToFileURL(resolve(root, p))), map = flag('--map', 'checkpoint'), minutes = +flag('--minutes', 12), N = +args[0] || 2, say = console.log; console.log = () => {};
const { createRaid, tickRaid } = await im('server/raid.js'), { lineOfSight } = await im('shared/sim/grid.js'), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const boxes = [0, 0]; const CALM = new Set(['idle', 'walk', 'loot', 'listen', 'camp']), out = {};
/** Nothing solid within two metres on any side, and under the sky. */
const bare = (raid, a) => { const f = raid.map.floors[a.z]; for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4; if (!lineOfSight(f.walls, a.x, a.y, a.x + Math.cos(t) * 2, a.y + Math.sin(t) * 2)) return false; } return true; };
for (let s = 1; s <= N; s++) {
  const raid = createRaid(map, s * 733, { populate: true }), mem = new Map(); let shots = null;
  for (let k = 0; k < 30 * 60 * minutes; k++) {
    tickRaid(raid);
    for (const b of raid.bots) { const a = b.actor; if (!a.alive || a.weapon?.justFired !== true) continue; const m = mem.get(b); if (!m) continue; m.o.shots++; if (bare(raid, a)) { m.o.shotsBare++; if (Math.hypot(a.vx, a.vy) < 0.3 && a.stance === 2) m.o.shotsStill++; } }
    if (k % 30) continue;
    for (const b of raid.bots) {
      if (!['contractor', 'scav'].includes(b.kind)) continue; const a = b.actor, o = out[b.kind] ||= { people: 0, alive: 0, state: {}, shots: 0, shotsBare: 0, shotsStill: 0, stoodBare: 0, stuck: 0, flips: 0, allLoot: 0, lootTeam: 0, sameCorner: 0, peeks: 0, lootBare: 0, loots: 0, back: 0, runCalm: 0, silent: 0, inFight: 0, spread: 0, spreadN: 0, clump: 0, died: 0, left: 0, wanderAlone: 0 };
      let m = mem.get(b); if (!m) { mem.set(b, m = { o, x: a.x, y: a.y, still: 0, state: b.state, past: [], peeks: [] }); o.people++; }
      if (!a.alive) { if (!m.dead) { m.dead = 1; o.died++; } continue; } if (a.health?.down) continue;
      o.alive++; o.state[b.state] = (o.state[b.state] || 0) + 1; const moved = gap(m, a), calm = CALM.has(b.state) && !b.target;
      m.still = moved < 0.25 ? m.still + 1 : 0; if (calm && m.still > 8 && b.state !== 'loot' && b.state !== 'camp' && a.z === 0 && bare(raid, a)) o.stoodBare++;
      if (b.path && m.still > 5 && !b.job) o.stuck++;
      if (b.state !== m.state) { m.past.push([k, b.state, m.state]); m.past = m.past.filter((q) => k - q[0] < 300); if (m.past.filter((q) => q[1] === b.state).length >= 3) o.flips++; if (b.state === 'peek' && b.nook) { o.peeks++; const p = b.nook.peek || b.nook.hide || a; if (m.peeks.filter((q) => k - q.k < 900 && gap(q, p) < 1.2).length >= 2) o.sameCorner++; m.peeks.push({ k, x: p.x, y: p.y }); } if (b.state === 'loot') o.loots++; }
      if (b.squad && b.kind === 'contractor' && b.state === 'loot') { const team = raid.bots.filter((q) => q !== b && q.squad === b.squad && q.actor.alive && !q.actor.health.down && gap(q.actor, a) < 25); if (team.length) { o.lootTeam++; if (team.every((q) => q.state === 'loot')) o.allLoot++; } }
      if (b.target || ['cover', 'fight', 'peek', 'pin', 'flank'].includes(b.state)) o.inFight++;
      if (b.squad && b.leader && calm) { const d = gap(a, b.leader.actor); o.spread += d; o.spreadN++; if (d < 1.5) o.clump++; if (d > 35) o.wanderAlone++; }
      m.x = a.x; m.y = a.y; m.state = b.state;
    }
  }
  for (const c of raid.containers.values()) { boxes[1]++; if (c.touched) boxes[0]++; }
}
say(JSON.stringify({ map, out, boxes })); process.exit(0);
