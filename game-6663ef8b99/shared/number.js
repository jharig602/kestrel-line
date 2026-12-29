import { SQUAD } from './tuning.js';

/** The numbers people read out to each other. Long enough that nobody finds one by trying, and figures only, for a controller. */
export const LONG = 8;
export function newNumber() { const [n] = crypto.getRandomValues(new Uint32Array(1)); return String(10 ** (LONG - 1) + Math.floor(n / 2 ** 32 * 9 * 10 ** (LONG - 1))); }
/** What a squad goes by. Nobody is asked before somebody comes in, so the code is the lock: over eight hundred thousand million of them. Nothing in it looks like anything else, such as a 0 and an O. */
export const SIGNS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function newCode() { let t = ''; while (t.length < LONG) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && t.length < LONG) t += SIGNS[b % 31]; return t; }
/** Wrong codes, `{ n, at }` or nothing yet. Each one running makes the wait longer. Seconds left of it, and one more. */
export function restLeft(was, now) { const s = was ? SQUAD.REST[Math.min(was.n, SQUAD.REST.length - 1)] : 0; return Math.ceil(Math.max(0, Math.min(s, was ? s + (was.at - now) / 1000 : 0))); }
export const wrongAgain = (was, now) => ({ n: was && now - was.at < SQUAD.FORGET * 1000 ? was.n + 1 : 1, at: now });
export const restSays = (s) => `Too many wrong codes. Try again in ${s > 90 ? `${Math.ceil(s / 60)} minutes` : `${s} second${s === 1 ? '' : 's'}`}`;
/** In two halves, with dots for what is still to come. */
export const spaced = (n = '') => { const t = n.padEnd(LONG, '·'); return `${t.slice(0, LONG / 2)} ${t.slice(LONG / 2)}`; };

/** Accept the raw invite and Discord's common text wrappers. Never truncate
 * a longer identifier, guess ambiguous characters, or choose between invites. */
export function pastedSquadCode(text) {
  if(typeof text!=='string' || text.length>2048)return null;
  const clean=text.normalize('NFKC').replace(/[\u200b-\u200f\u2060\ufeff]/g,'')
    .replace(/[`*~|>]/g,' ').replace(/[‐‑‒–—−]/g,'-').toUpperCase().trim();
  const compact=clean.replace(/[\s-]/g,'');
  const valid=s=>s.length===LONG && [...s].every(c=>SIGNS.includes(c));
  if(valid(compact))return compact;
  // A copied chat message can include a label and an invite on its own line.
  const matches=clean.match(/(?:^|[^A-Z0-9_])([A-Z0-9]{4}(?:\s*-\s*|\s+)?[A-Z0-9]{4})(?=$|[^A-Z0-9_])/g) || [];
  const codes=matches.map(s=>s.replace(/[^A-Z0-9]/g,'')).filter(valid);
  return codes.length===1 ? codes[0] : null;
}
