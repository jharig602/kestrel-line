/**
 * window.DBG - the in-browser debug harness.
 *
 * Same house rule as the other games in this directory: anything worth checking by hand
 * gets a function here so it can be checked the same way twice. The heavy regression
 * suites live in test/ and run under bare Node; DBG is for the things that only exist
 * once a browser, a socket and a live raid are involved.
 */

import { SIM, NET, MOVE } from '../shared/tuning.js';
import { lineOfSight, castRay, circleFits } from '../shared/sim/grid.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { wallsOf } from '../shared/world/floors.js';
import { BODY } from '../shared/tuning.js';

export function installDebug(refs) {
  const { game, pred, net, view, input, menu, pumpCommands, renderOnce } = refs;
  const here = () => wallsOf(game.map, pred.me.z);

  const DBG = {
    // NOT `net` - DBG.net() below is a method, and a shorthand property of the same name
    // would be silently overwritten by it. The connection object is reached as DBG.link.
    game, pred, view, input, menu,
    link: net,

    /**
     * Drive the game by hand for `seconds`, then draw one frame.
     *
     * The Browser pane frequently refuses to composite, and when it does not composite
     * requestAnimationFrame never fires - so the render loop stops and, historically, so
     * did everything hanging off it. The command clock has since been moved onto a timer
     * for reasons that matter in real play (see the header of client/main.js), so the game
     * keeps running regardless; this exists so a screenshot can still be forced, and so a
     * scripted check can advance a known amount of time rather than hoping.
     *
     * Real elapsed time, not simulated: the server is a separate process and cannot be
     * fast-forwarded, so this waits.
     */
    async step(seconds = 1) {
      const t0 = performance.now();
      const until = t0 + seconds * 1000;
      while (performance.now() < until) {
        pumpCommands();
        await new Promise((r) => setTimeout(r, 8));
      }
      renderOnce(performance.now());
      return { seconds: +((performance.now() - t0) / 1000).toFixed(2), commandsSent: input.seq };
    },

    /**
     * Hold a set of keys down for a while, then release them, pumping throughout.
     *
     * Takes the same key codes the game binds, so it drives the REAL input path rather
     * than poking at the actor. A test that moves the actor directly proves nothing about
     * whether the keyboard works.
     */
    async hold(codes, seconds = 1) {
      const list = Array.isArray(codes) ? codes : [codes];
      const from = { x: pred.me.x, y: pred.me.y };
      for (const code of list) window.dispatchEvent(new KeyboardEvent('keydown', { code }));
      await DBG.step(seconds);
      for (const code of list) window.dispatchEvent(new KeyboardEvent('keyup', { code }));
      await DBG.step(0.2);
      return {
        keys: list,
        from: [+from.x.toFixed(2), +from.y.toFixed(2)],
        to: [+pred.me.x.toFixed(2), +pred.me.y.toFixed(2)],
        movedMetres: +Math.hypot(pred.me.x - from.x, pred.me.y - from.y).toFixed(2),
        sprinting: pred.me.sprinting,
        speed: +Math.hypot(pred.me.vx, pred.me.vy).toFixed(2),
      };
    },

    /** One-line summary of whether the netcode is behaving. */
    net() {
      const s = pred.stats;
      return {
        status: game.status,
        rtt: Math.round(net.rtt),
        serverTick: pred.serverTick,
        pendingCommands: pred.pending.length,
        reconciles: s.reconciles,
        lastErrorCm: +(s.lastError * 100).toFixed(2),
        worstErrorCm: +(s.worstError * 100).toFixed(2),
        remotes: pred.remotes.size,
        snapshotsIn: net.snapshotsIn,
        kibSent: +(net.sentBytes / 1024).toFixed(2),
        kibRecv: +(net.recvBytes / 1024).toFixed(2),
      };
    },

    /**
     * Design invariants that can only be checked live.
     *
     * These are the M1 half of what will grow into the full DBG.validate(). The one that
     * matters most is the last: from M2 onward, a snapshot containing an actor the viewer
     * cannot see is a wallhack, and it must fail here before it ships.
     */
    validate() {
      const fails = [];
      const check = (cond, msg) => { if (!cond) fails.push(msg); };

      if (game.mode !== 'raid') return { ok: false, fails: ['not in a raid'] };
      if (game.map) {
        check(circleFits(here(), pred.me.x, pred.me.y, BODY.RADIUS),
          `you are inside geometry at ${pred.me.x.toFixed(2)},${pred.me.y.toFixed(2)}`);
      }

      check(pred.pending.length <= NET.INPUT_HISTORY,
        `pending command history overflowed (${pred.pending.length})`);

      // Judge divergence on the CURRENT error, not the all-time worst: one legitimate
      // hitch, or a deliberate DBG.desync(), leaves a spike in the worst figure forever
      // and would make this permanently red for no reason.
      check(pred.stats.lastError < 0.5,
        `current prediction error ${(pred.stats.lastError * 100).toFixed(1)}cm - prediction is diverging`);

      // The worst figure is still worth checking, minus anything we injected ourselves.
      const injected = pred.stats.injectedError || 0;
      check(pred.stats.worstError - injected < 2,
        `worst prediction error ${pred.stats.worstError.toFixed(2)}m (${injected.toFixed(2)}m of it injected by DBG.desync)`);

      // Nobody should ever be drawn on top of a wall.
      for (const r of pred.remotes.values()) {
        const s = r.latest;
        if (!s) continue;
        check(circleFits(wallsOf(game.map, s.z), s.x, s.y, BODY.RADIUS),
          `remote ${s.id} is inside geometry at ${s.x.toFixed(2)},${s.y.toFixed(2)}`);
      }

      // THE WALLHACK CHECK.
      //
      // Every actor the server sent must be one this client could actually perceive. If
      // an unperceivable actor ever appears here, the interest set has a hole - and a hole
      // in the interest set is a wallhack that no amount of client-side fog would hide.
      //
      // Recomputed locally with the same shared/sim/vision.js the server used. A small
      // amount of disagreement is expected and legitimate: remotes are drawn interpolated
      // into the past, so someone who has just stepped behind a wall is still being drawn
      // at a position where they were visible. That is why the check runs against the
      // LATEST received sample rather than the interpolated draw position.
      for (const r of pred.remotes.values()) {
        const s = r.latest;
        if (!s) continue;
        const v = visibilityOf(game.map, pred.me, {
          x: s.x, y: s.y, z: s.z, stance: s.stance, id: s.id,
        });
        check(v !== SEEN.NONE,
          `WALLHACK: actor ${s.id} at ${s.x.toFixed(1)},${s.y.toFixed(1)} was sent but is not perceivable`);
      }

      return fails.length ? { ok: false, fails } : { ok: true, checks: 'all live invariants hold' };
    },

    /**
     * What the server has told us about, and how. The quickest way to see the fog working:
     * walk until somebody drops out of this list.
     */
    perceived() {
      const out = [];
      for (const r of pred.remotes.values()) {
        const s = r.latest;
        out.push({
          id: s.id,
          at: [+s.x.toFixed(1), +s.y.toFixed(1)],
          as: ['none', 'sensed', 'seen'][s.perception] || '?',
          metres: +Math.hypot(s.x - pred.me.x, s.y - pred.me.y).toFixed(1),
        });
      }
      return { you: [+pred.me.x.toFixed(1), +pred.me.y.toFixed(1)], contacts: out };
    },

    /** Sound markers currently on screen. */
    heard() {
      return pred.sounds.map((s) => ({
        at: [+s.x.toFixed(1), +s.y.toFixed(1)],
        strength: +s.strength.toFixed(2),
        ageMs: Math.round(performance.now() - s.bornAt),
      }));
    },

    /**
     * Line of sight from you to a world point, using the same function the server will use
     * for vision at M2. Handy for arguing with the map.
     */
    los(x, y) {
      return lineOfSight(here(), pred.me.x, pred.me.y, x, y);
    },

    /** Trace a ray from you at a given angle and report what it hits. */
    ray(angle = pred.me.aim, maxDist = 64) {
      const r = castRay(here(), pred.me.x, pred.me.y, Math.cos(angle), Math.sin(angle), maxDist);
      return { hit: r.hit, tile: [r.tx, r.ty], material: r.mat, metres: +r.dist.toFixed(2) };
    },

    /**
     * Teleport, client side only.
     *
     * Deliberately does NOT move you on the server - the server will correct it within a
     * snapshot. That is the point: it is the fastest way to prove reconciliation is
     * actually running, because a teleport that sticks means it is not.
     */
    desync(x, y) {
      const injected = Math.hypot(x - pred.me.x, y - pred.me.y);
      // Remember how far we deliberately lied, so validate() does not then report our own
      // test as a netcode fault. Without this the worst-error statistic is permanently
      // poisoned by having been measured.
      pred.stats.injectedError = Math.max(pred.stats.injectedError || 0, injected);
      pred.me.x = x; pred.me.y = y;
      return `moved ${injected.toFixed(2)}m locally - the server should drag you back within one snapshot`;
    },

    /** Clear the prediction counters, for taking a clean measurement. */
    resetStats() {
      pred.stats.reconciles = 0;
      pred.stats.lastError = 0;
      pred.stats.worstError = 0;
      pred.stats.replayed = 0;
      pred.stats.injectedError = 0;
      return 'prediction counters cleared';
    },

    /** Reference numbers, so a feel discussion has something to stand on. */
    tuning() {
      return {
        simHz: SIM.HZ,
        snapshotHz: NET.SNAPSHOT_HZ,
        walk: MOVE.SPEED_WALK,
        sprint: MOVE.SPEED_SPRINT,
        crouch: MOVE.SPEED_CROUCH,
        metresPerTickSprinting: +(MOVE.SPEED_SPRINT * SIM.DT).toFixed(4),
        bodyRadius: BODY.RADIUS,
        reconcileEpsilonCm: NET.RECONCILE_EPSILON * 100,
      };
    },

    /** Point the cursor at a place in the world, through the real input path. */
    aim(x, y) {
      [input.cursorX, input.cursorY] = view.project(x, y, pred.me.z, 1.25);
      return [input.cursorX, input.cursorY];
    },

    /**
     * Walk somewhere by pressing keys, finding the way round walls. Resolves when you get
     * there, die, or run out of time. `each` runs every step, for scripting a fight on the way.
     */
    async goto(x, y, { run = false, within = 0.6, seconds = 60, each = null } = {}) {
      const until = performance.now() + seconds * 1000, me = () => pred.me, z = me().z;
      const f = game.map.floors[z], clear = (tx, ty) => circleFits(f.walls, tx + 0.5, ty + 0.5, BODY.RADIUS);
      const from = new Map(), start = `${Math.floor(x)},${Math.floor(y)}`, queue = [[Math.floor(x), Math.floor(y)]];
      from.set(start, null);
      while (queue.length) { const [a, b] = queue.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${a + dx},${b + dy}`; if (from.has(k) || !clear(a + dx, b + dy)) continue; from.set(k, [a, b]); queue.push([a + dx, b + dy]); } }
      const keys = ['up', 'down', 'left', 'right'];
      let tx = x, ty = y, stuck = 0, lx = 0, ly = 0;
      while (performance.now() < until && game.mode === 'raid' && !game.dead && me().z === z) {
        const m = me();
        if (Math.hypot(m.x - x, m.y - y) < within) break;
        const next = from.get(`${Math.floor(m.x)},${Math.floor(m.y)}`);
        if (next) { tx = next[0] + 0.5; ty = next[1] + 0.5; } else { tx = x; ty = y; }
        for (const k of keys) input.down.delete(k);
        if (tx - m.x > 0.14) input.down.add('right'); if (tx - m.x < -0.14) input.down.add('left');
        if (ty - m.y > 0.14) input.down.add('down'); if (ty - m.y < -0.14) input.down.add('up');
        if (run) input.down.add('sprint');
        if (each) each(m); else DBG.aim(m.x + (tx - m.x) * 6, m.y + (ty - m.y) * 6);
        stuck = Math.hypot(m.x - lx, m.y - ly) < 0.01 ? stuck + 1 : 0; lx = m.x; ly = m.y;
        if (stuck > (each ? 600 : 60)) break;
        await new Promise((r) => setTimeout(r, 25));
      }
      input.release();
      return { at: [+me().x.toFixed(1), +me().y.toFixed(1), me().z], mode: game.mode, dead: game.dead };
    },

    /** Tap a bound key through the real handler. */
    async tap(code, holdMs = 90) {
      window.dispatchEvent(new KeyboardEvent('keydown', { code })); await new Promise((r) => setTimeout(r, holdMs));
      window.dispatchEvent(new KeyboardEvent('keyup', { code }));
    },

    /** Where the frame time goes, averaged over n forced frames. */
    bench(n = 60) {
      const t0 = performance.now();
      for (let i = 0; i < n; i++) { renderOnce(performance.now()); }
      const gl = view.gl.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return { msPerFrame: +((performance.now() - t0) / n).toFixed(2), calls: view.gl.info.render.calls, triangles: view.gl.info.render.triangles };
    },

    help() {
      return [
        'DBG.step(s)      run for s seconds and draw a frame (works with no compositor)',
        'DBG.hold(k,s)    hold key codes for s seconds through the real input path',
        'DBG.goto(x,y)    walk there through the real input path',
        'DBG.tap(code)    press a key once',
        'DBG.bench(n)     milliseconds per frame',
        'DBG.aim(x,y)     put the cursor over a world point',
        'DBG.net()        connection and prediction counters',
        'DBG.perceived()  who the server has told you about, and how',
        'DBG.heard()      sound markers currently on screen',
        'DBG.validate()   live design invariants',
        'DBG.los(x,y)     line of sight from you to a world point',
        'DBG.ray(angle)   what a ray from you hits',
        'DBG.desync(x,y)  move locally only - proves reconciliation runs',
        'DBG.resetStats() clear the prediction counters',
        'DBG.tuning()     the numbers that decide how movement feels',
      ].join('\n');
    },
  };

  window.DBG = DBG;
  console.log('%cKESTREL LINE', 'color:#7fd1a6;font-weight:600', '- DBG.help() for the debug harness');
  return DBG;
}
