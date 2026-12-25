/** The workbench for synth.js: a few hundred thousand sums per sound, done where they cannot drop a frame. */
import * as synth from './synth.js';
import { makeRng } from '../shared/core/rng.js';

const rng = makeRng(4127);
self.onmessage = ({ data: { rate, jobs } }) => {
  for (const [key, fn, args] of jobs) { const x = [synth[fn](rate, rng, ...args)].flat(); self.postMessage({ key, fn, x }, x.map((q) => q.buffer)); }
};
