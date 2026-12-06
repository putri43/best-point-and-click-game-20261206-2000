// config.js — every fixed number and line of text for "The Last Light of Pasar Malam".
// One scene, one quest: light the big lantern, earn the brass key, open the spice chest.
'use strict';

const CONFIG = {
  title: 'The Last Light of Pasar Malam',
  width: 1280,
  height: 720,
  sceneHeight: 520,      // painted night-market scene: y 0..520
  dialogueY: 520,        // dialogue panel: y 520..618
  dialogueHeight: 98,
  inventoryY: 618,       // inventory strip: y 618..720
  inventoryHeight: 102,
  fixedStep: 1 / 60,     // fixed timestep, seconds
  defaultSeed: 7,
};

// Hotspot shapes, in scene coordinates. Each one must LOOK clickable:
// a glowing gold outline and a label tag drawn over the scene.
const HOTSPOTS = {
  lantern: {
    id: 'lantern',
    label: 'LANTERN',
    kind: 'ellipse',
    cx: 640, cy: 250, rx: 95, ry: 105,
    verb: 'Light it',
  },
  chest: {
    id: 'chest',
    label: 'SPICE CHEST',
    kind: 'rect',
    x: 170, y: 355, w: 200, h: 90,
    verb: 'Open it',
  },
  keeper: {
    id: 'keeper',
    label: 'KEEPER BIMO',
    kind: 'ellipse',
    cx: 960, cy: 380, rx: 95, ry: 135,
    verb: 'Talk',
  },
  // The firefly jar sits on the stall counter until the player picks it up.
  // It is a small pickup, not one of the three labelled hotspots.
  jarPickup: {
    id: 'jarPickup',
    label: 'JAR OF FIREFLIES',
    kind: 'circle',
    cx: 566, cy: 418, r: 30,
    verb: 'Take it',
  },
};

// The two inventory objects. The chain is story-solved, never combine-everything:
// fireflies -> lantern (light), brass key -> chest (ending).
const ITEMS = {
  jar: {
    id: 'jar',
    name: 'Jar of Fireflies',
    short: 'Fireflies',
    hint: 'They hum like tiny lamps.',
  },
  key: {
    id: 'key',
    name: 'Brass Key',
    short: 'Brass Key',
    hint: 'Warm from the keeper’s hand.',
  },
};

// Where the inventory slots sit in the strip.
const INVENTORY_SLOTS = [
  { item: 'jar', x: 88, y: 632, size: 76 },
  { item: 'key', x: 196, y: 632, size: 76 },
];

// Seeded fireflies drifting over the market (positions are fractions of the scene).
const FIREFLY_SEEDS = [
  [0.08, 0.30], [0.16, 0.18], [0.24, 0.38], [0.31, 0.22], [0.38, 0.42],
  [0.44, 0.16], [0.52, 0.34], [0.60, 0.20], [0.68, 0.40], [0.76, 0.24],
  [0.83, 0.36], [0.90, 0.18], [0.95, 0.32], [0.05, 0.44], [0.70, 0.46],
];

// Seeded stars in the night sky (fractions of the scene width/height).
const STAR_SEEDS = [
  [0.03, 0.06], [0.09, 0.12], [0.15, 0.04], [0.22, 0.10], [0.28, 0.05],
  [0.35, 0.11], [0.42, 0.04], [0.48, 0.09], [0.55, 0.05], [0.62, 0.10],
  [0.69, 0.04], [0.77, 0.09], [0.84, 0.05], [0.91, 0.11], [0.97, 0.06],
  [0.12, 0.20], [0.33, 0.16], [0.58, 0.15], [0.88, 0.20], [0.47, 0.19],
];

if (typeof module !== 'undefined') module.exports = { CONFIG, HOTSPOTS, ITEMS, INVENTORY_SLOTS, FIREFLY_SEEDS, STAR_SEEDS };
