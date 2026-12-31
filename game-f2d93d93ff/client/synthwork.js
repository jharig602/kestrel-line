/** The workbench for synth.js: a few hundred thousand sums per sound, done where they cannot drop a frame. */
import { fieldTexture } from './fieldAudio.js';
import * as synth from './synth.js';
import { makeRng } from '../shared/core/rng.js';

const rng = makeRng(4127), fieldRng = makeRng(66277);
self.onmessage = ({ data: { rate, jobs } }) => {
  for (const [key, fn, args] of jobs) {
    const x = fn === 'field' ? [fieldTexture(args[0],fieldRng)] : [synth[fn](rate,rng,...args)].flat();
    self.postMessage({ key, fn, x }, x.map((q) => q.buffer));
  }
};
