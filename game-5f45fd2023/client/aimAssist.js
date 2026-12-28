// Touch steering only. Work from the thumb's absolute bearing on every command
// so an assisted shot cannot seed a wider search on the following tick.
import { angleDelta, clamp, wrapAngle } from '../shared/core/mathx.js';
import { TEAM } from '../shared/sim/actor.js';
import { lineOfSight } from '../shared/sim/grid.js';
import { obscured } from '../shared/sim/throws.js';
import { SEEN } from '../shared/sim/vision.js';
import { wallsOf } from '../shared/world/floors.js';
import { SIM } from '../shared/tuning.js';

export const strengths = { Off: 0, Low: .36, Medium: .65, High: .86 };
const deg = Math.PI / 180;

function seenNow(o, me, pred, view, role) {
  // The renderer holds the last sample briefly after a contact disappears.
  // Do not assist during that grace period, or on sound/awareness silhouettes.
  const last = pred.remotes.get(o.id)?.samples.at(-1);
  if (o.perception !== SEEN.SEEN || last?.tick !== pred.serverTick ||
      !last.alive || last.perception !== SEEN.SEEN || last.z !== me.z) return false;
  // Locals can encounter neutral scavengers. Treat unknown teams conservatively.
  if (view.mates?.has(o.id)) return false;
  if (role === 'scav' && view.looks.get(o.id)?.[7] !== TEAM.CONTRACTOR) return false;
  return lineOfSight(wallsOf(view.level.map, me.z), me.x, me.y, last.x, last.y);
}

export function makeAssist() {
  let tracked = null, correction = 0;
  function reset() { tracked = null; correction = 0; }

  function steer(raw, strength, me, others, pred, view, role, range) {
    const grid = wallsOf(view.level.map, me.z);
    let best = Infinity, target = null, error = 0, width = 0;
    for (const entry of range ? range.targets : others) {
      const o = range ? entry.a : entry;
      if (range && (entry.lit===false || me.dazzled || obscured(me,o,me.clouds))) continue;
      if (!o.alive || o.id === me.id || o.z !== me.z) continue;
      const dx = o.x - me.x, dy = o.y - me.y, distance = Math.hypot(dx, dy);
      if (distance < .5) continue;
      const delta = angleDelta(raw, Math.atan2(dy, dx));
      const cone = Math.min(10 * deg, (2 + strength * 3) * deg + Math.atan(.48 / distance));
      if (Math.abs(delta) >= cone) continue;
      // A small preference for the current contact avoids jitter on crossings.
      const cost = Math.abs(delta) * (tracked === o.id ? .78 : 1) + distance * .015 * deg;
      if (cost >= best) continue;
      const [x, y, front] = view.project(o.x, o.y, o.z, 1.25);
      if (!front || x < 0 || y < 0 || x >= view.w || y >= view.h) continue;
      if (!lineOfSight(grid, me.x, me.y, o.x, o.y)) continue;
      if (!range && !seenNow(o, me, pred, view, role)) continue;
      best = cost; target = o.id; error = delta; width = cone;
    }
    if (target === null) { reset(); return raw; }
    // Compress thumb motion near centre, fade out at the cone edge and limit
    // rotation per simulation tick. Never pull past the target on a reversal.
    if (target !== tracked || correction * error <= 0) correction = 0;
    tracked = target;
    const pull = error * strength * (1 - (error / width) ** 2);
    const step = 36 * deg * SIM.DT;
    correction += clamp((pull - correction) * .55, -step, step);
    correction = clamp(correction, -Math.abs(error), Math.abs(error));
    return wrapAngle(raw + correction);
  }
  return { reset, steer };
}
