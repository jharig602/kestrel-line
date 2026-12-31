/**
 * Where somebody walked in a raid, in as few letters as will do: it goes in the raid log, and that lives in a browser.
 * One square metre every TRAIL.EVERY seconds. `.` is still there, two letters are a step away, and `!` starts a place in full.
 */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', MID = 32;
const num = (c) => ABC.indexOf(c), full = (n) => ABC[n >> 6 & 63] + ABC[n & 63];

export const newTrail = () => ({ text: '', x: null, y: null, z: null });
export function addTo(t, at) {
  const x = Math.max(0, Math.floor(at.x)), y = Math.max(0, Math.floor(at.y)), z = at.z || 0, dx = x - t.x, dy = y - t.y;
  if (t.x === null || z !== t.z || Math.abs(dx) > 31 || Math.abs(dy) > 31) t.text += '!' + ABC[z & 63] + full(x) + full(y);
  else t.text += dx || dy ? ABC[dx + MID] + ABC[dy + MID] : '.';
  Object.assign(t, { x, y, z }); return t;
}
/** Back to places: [[x, y, z], ...]. Anything damaged ends it there. */
export function readTrail(text) {
  const out = []; let x = null, y = 0, z = 0; if (typeof text !== 'string') return out;
  for (let i = 0; i < text.length;) {
    if (text[i] === '!') { const c = [1, 2, 3, 4, 5].map((k) => num(text[i + k] || '?')); if (c.includes(-1)) break; z = c[0]; x = c[1] * 64 + c[2]; y = c[3] * 64 + c[4]; i += 6; }
    else if (x === null) break;
    else if (text[i] === '.') i++;
    else { const dx = num(text[i]), dy = num(text[i + 1] || '?'); if (dx < 0 || dy < 0) break; x += dx - MID; y += dy - MID; i += 2; }
    out.push([x, y, z]);
  }
  return out;
}
/** Every nth place of it, for raids long ago. */
export function thinTrail(text, n) { const t = newTrail(); readTrail(text).forEach(([x, y, z], i) => { if (i % n === 0) addTo(t, { x, y, z }); }); return t.text; }
