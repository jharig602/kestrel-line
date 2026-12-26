/**
 * Where a sound is being made, as far as the ear is concerned.
 *
 * Looks round from a spot, the way the sound will go, and says how much of each place in synth.js
 * is there: a cupboard, a warehouse, a tunnel, a yard with walls to slap against, an open valley.
 */

import { castRay } from '../shared/sim/grid.js';
import { isOpaque } from '../shared/sim/materials.js';
import { wallsOf, surfaceAt } from '../shared/world/floors.js';

const INDOORS = new Set(['wood', 'tile', 'metal']), RAYS = 16, FAR = 30;

export function acoustics(map, x, y, z) {
  const walls = wallsOf(map, z), inside = map.light === 'dark' || INDOORS.has(surfaceAt(map, x, y, z));
  let sum = 0, close = 0;
  for (let k = 0; k < RAYS; k++) { const a = k / RAYS * Math.PI * 2, d = castRay(walls, x, y, Math.cos(a), Math.sin(a), FAR, isOpaque).dist; sum += d; if (d < 13) close++; }
  const wide = sum / RAYS;                                  // how far you can go before you hit something
  if (map.light === 'dark') { const big = Math.min(1, Math.max(0, (wide - 2.2) / 3)); return { inside, room: 0.35 * (1 - big), tunnel: 0.65 + 0.35 * big }; }
  if (inside) { const big = Math.min(1, Math.max(0, (wide - 2.4) / 2.6)); return { inside, room: 1 - big * 0.85, hall: big }; }
  const shut = close / RAYS;
  return { inside, yard: Math.min(1, shut * 1.5), valley: 1 - shut * 0.45 };
}
