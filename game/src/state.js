// state.js — the whole game state, and the one place that changes it.
// The lamp-keeper REMEMBERS: his lines, and what he owes you, depend on these flags.
'use strict';

function newGameState(seed) {
  return {
    seed: seed,
    time: 0,                 // simulated seconds, advanced by the fixed step only
    lightLevel: 0,           // 0 = lantern dark, 1 = market lit; eases toward its target
    lightTarget: 0,
    streamTime: -1,          // >= 0 while fireflies stream jar -> lantern (seconds since start)
    jarTaken: false,         // firefly jar picked up from the counter
    metKeeper: false,        // player has talked to Bimo at least once
    lanternLit: false,       // the big lantern burns
    keyGiven: false,         // Bimo handed over the brass key
    chestOpen: false,        // the spice chest stands open
    ending: false,           // the thank-you ending is showing
    inventory: [],           // item ids in strip order: 'jar', then 'key'
    selectedItem: null,      // item id the player picked in the strip, or null
    speaker: 'BIMO — LAMP-KEEPER',
    dialogue: 'No light, no market. Light my lantern and I’ll owe you the key.',
    hovered: null,           // hotspot id under the mouse, or null
    mouseX: -1,
    mouseY: -1,
    played: [],              // every story beat, in order (drives the playtest report)
  };
}

// Give the player an item, once, in strip order.
function giveItem(state, itemId) {
  if (state.inventory.indexOf(itemId) === -1) state.inventory.push(itemId);
}

// The fireflies are spent once they light the lantern; the jar stays, dimmer.
function jarIsSpent(state) {
  return state.lanternLit;
}

if (typeof module !== 'undefined') module.exports = { newGameState, giveItem, jarIsSpent };
