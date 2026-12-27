/** Small pure maths helpers shared by server and client. No DOM, no Node. */

export const TAU = Math.PI * 2;

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

export function lerp(a, b, t) { return a + (b - a) * t; }

/** Frame-rate independent exponential smoothing. `rate` is "units of catch-up per second". */
export function damp(a, b, rate, dt) { return lerp(a, b, 1 - Math.exp(-rate * dt)); }

/** Wrap to (-PI, PI]. Every angle that crosses the seam must go through this. */
export function wrapAngle(a) {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
}

/** Shortest signed angular distance from `a` to `b`. */
export function angleDelta(a, b) { return wrapAngle(b - a); }

/** Interpolate angles the short way round the circle. */
export function lerpAngle(a, b, t) { return wrapAngle(a + angleDelta(a, b) * t); }

export function len(x, y) { return Math.hypot(x, y); }

export function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }

export function distSq(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  return dx * dx + dy * dy;
}

/** Scale (x,y) to length `to`. Returns [0,0] for a zero vector rather than NaN. */
export function setLength(x, y, to) {
  const l = Math.hypot(x, y);
  if (l < 1e-9) return [0, 0];
  const k = to / l;
  return [x * k, y * k];
}

/** Clamp a vector's magnitude, leaving direction alone. */
export function clampLength(x, y, max) {
  const l = Math.hypot(x, y);
  if (l <= max || l < 1e-9) return [x, y];
  const k = max / l;
  return [x * k, y * k];
}

/**
 * Quantise for the wire. Snapshots carry a lot of floats and full precision is wasted
 * bandwidth; `q(v, 100)` keeps centimetres. Both sides must agree on the divisor, so
 * only the protocol module calls this.
 */
export function q(v, scale) { return Math.round(v * scale) / scale; }
