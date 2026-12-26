/**
 * Seeded PRNG. Deterministic and portable, so a raid seeded on the server produces the
 * same loot spawns, patrol routes and boss placement anywhere it is replayed - which is
 * what makes a desync reproducible instead of a ghost story.
 *
 * mulberry32: fast, tiny, good enough distribution for a game.
 */
export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    /** [0,1) */
    next,
    /** [lo,hi) */
    range: (lo, hi) => lo + next() * (hi - lo),
    /** integer [lo,hi] inclusive */
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    /** true with probability p */
    chance: (p) => next() < p,
    /** uniform pick */
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    /** weighted pick: items are [value, weight] pairs. Rarity tables use this. */
    weighted(pairs) {
      let total = 0;
      for (const [, w] of pairs) total += w;
      let r = next() * total;
      for (const [v, w] of pairs) { r -= w; if (r <= 0) return v; }
      return pairs[pairs.length - 1][0];
    },
    /** In-place Fisher-Yates, using this stream so shuffles stay reproducible. */
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    /** Current internal state, so a raid can be snapshotted and resumed. */
    save: () => a,
    restore: (s) => { a = s >>> 0; },
  };
}

/** A non-deterministic seed, for picking a raid seed at creation time only. */
export function randomSeed() {
  return (Math.random() * 0xffffffff) >>> 0;
}
