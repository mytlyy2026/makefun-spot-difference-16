// random.js — a tiny deterministic PRNG. The same seed always grows the
// same garden decoration, so screenshots taken with ?seed=1 reproduce
// exactly and a difference never moves between visits.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A seeded stream scoped to one garden and one decoration family, so
// adding a stone to the pond never reshuffles the bamboo.
export function gardenStream(seed, gardenIndex, family) {
  let h = seed ^ Math.imul(gardenIndex + 1, 0x9e3779b1);
  for (let i = 0; i < family.length; i++) h = Math.imul(h ^ family.charCodeAt(i), 0x85ebca6b);
  return mulberry32(h >>> 0);
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

// A deterministic shuffle: the same seed always deals the same order,
// used when a garden scatters its decoration.
export function seededShuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
