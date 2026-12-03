// Small deterministic RNG helpers (mulberry32) plus letter drawing.

export function makeRng(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// English letter frequency, as a bag to draw from.
const LETTER_BAG = (
  'EEEEEEEEEEEE' +
  'TTTTTTTTT' +
  'AAAAAAAA' +
  'OOOOOOOO' +
  'IIIIIII' +
  'NNNNNNN' +
  'SSSSSS' +
  'HHHHHH' +
  'RRRRRR' +
  'DDDD' +
  'LLLL' +
  'UUU' +
  'CCC' +
  'MMM' +
  'WW' +
  'FF' +
  'GG' +
  'YY' +
  'PP' +
  'BB' +
  'V' +
  'K' +
  'J' +
  'X' +
  'Q' +
  'Z'
);

export function randomLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}
