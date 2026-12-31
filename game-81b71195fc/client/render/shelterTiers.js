// The upper levels of a station, until each has a model of its own: an enamel plate on a stand with a stroke for every level, gold at the last.
import { HIGHER, TOP } from '../../shared/data/stationLevels.js';

/** Where each thing in the Bivouac stands, and where its marker goes. */
export const anchors = {
  water:[-4.47,.3,-3.29],intel:[3.98,.32,-3.19],recycler:[7.46,.11,.47],
  gym:[-8.87,.11,-.807],tub:[-8.81,-.06,-9.32],coach:[-4.96,.06,-9.41],
  pantry:[-4.41,.12,-.32],press:[10.36,.07,-2.86],sewing:[7.57,.1,5.48],
  armory:[10.49,.11,.47],arcade:[-4.31,1.05,4.956],shelves:[10.43,.11,5.48],
  infirmary:[-10.46,.18,3.08],stove:[-1.74,.12,-2.86],radio:[1.23,.12,-3.01],
  bench:[7.69,.15,-2.93],miner:[4.28,.11,-.128],crew:[-7.24,.15,3.08],
  rack:[-10.36,0.12,6.68],corner:[-6.96,0.4,7.21],range:[-1.31,.06,-9.04]
};
const first = (id) => TOP - HIGHER[id].length, iron = '#303a41', enamel = '#dfe6e2', ink = '#26323a', gold = '#e8b545', dark = '#5b3f0c';

export function tiers({ box, bar }, levels) {
  let tag = 0;
  for (const id of Object.keys(HIGHER)) {
    const own = id.startsWith('rn-'), n = Math.min(TOP, levels[id] || 0), at = own ? tag++ : 0;
    if (n <= first(id)) continue;
    const best = n === TOP, plate = best ? gold : enamel, line = best ? dark : ink;
    if (own) {
      // Along the front edge of the Roughnecks' bench.
      const x = -7.86 + at * .37, z = 7.5; box(x, .672, z, .3, .13, .03, plate);
      for (let i = 0; i < n; i++) box(x - .1 + i * .05, .69, z + .018, .018, .09, .012, line);
      continue;
    }
    const [ax, , az] = anchors[id], x = ax + .62, z = az + .2;
    box(x, 0, z, .24, .03, .2, iron); bar([x, .03, z], [x, .62, z - .03], .028, iron); box(x, .6, z, .42, .27, .035, plate);
    for (let i = 0; i < n; i++) box(x - .14 + i * .07, .65, z + .021, .026, .17, .014, line);
  }
}
