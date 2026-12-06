// random.js — one small seeded generator, so every staged shot renders identically.
'use strict';

// mulberry32: a tiny deterministic generator. Same seed, same market, every run.
function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A gentle wobble in [-1, 1] from a phase, for fireflies and lantern sway.
function wobble(phase) {
  return Math.sin(phase) * 0.6 + Math.sin(phase * 2.7 + 1.3) * 0.4;
}

if (typeof module !== 'undefined') module.exports = { makeSeededRandom, wobble };
