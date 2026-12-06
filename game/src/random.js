// Seeded PRNG for the painted texture only (speckles, grain, stars).
// Game logic never rolls dice: every puzzle step is deterministic.
// mulberry32 — small, fast, reproducible from one integer seed.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A tiny deterministic random source bound to one seed.
function makeRandom(seed) {
  const next = mulberry32(seed);
  return {
    next,
    range: function (lo, hi) {
      return lo + next() * (hi - lo);
    },
    rangeInt: function (lo, hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    pick: function (arr) {
      if (!arr || arr.length === 0) throw new Error('makeRandom.pick: empty array');
      return arr[Math.floor(next() * arr.length)];
    },
  };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { mulberry32, makeRandom };
}
