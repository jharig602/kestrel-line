/** The miner in the Bivouac. It runs whether you are here or not, until it is full. */
import { MINER } from '../tuning.js';

const HOUR = 3600000;

/** `m` is { at, done }: the coins it had, as a fraction, at that time. What it has now. */
export function mined(m, level, now) {
  const done = Math.max(0, m?.done || 0), hours = MINER.HOURS[level || 0], holds = MINER.HOLDS[level || 0];
  if (!hours) return { at: now, done, ready: Math.floor(done), holds, next: 0 };
  const all = Math.max(done, Math.min(holds, done + Math.max(0, now - (m?.at || now)) / (hours * HOUR)));
  // A hair over, so that a coin that is due is not a rounding error short.
  const ready = Math.floor(all + 1e-9);
  return { at: now, done: all, ready, holds, next: all >= holds ? 0 : (ready + 1 - all) * hours * HOUR };
}
