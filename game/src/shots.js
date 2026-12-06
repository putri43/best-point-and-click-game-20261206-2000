// shots.js — staging for screenshots, driven through the REAL play path.
// Every shot clicks the actual hotspots and uses the actual items, in order,
// then freezes the simulation so the frame a screenshot takes is the frame staged.
// Nothing here sets a flag the game itself could not reach by playing.
'use strict';

function shotParams() {
  const q = new URLSearchParams(window.location.search);
  return {
    shot: q.get('shot') || null,
    seed: parseInt(q.get('seed') || String(CONFIG.defaultSeed), 10),
    playtest: q.get('playtest') === '1',
  };
}

// Advance the simulation by whole fixed steps, exactly as the live loop would.
function advanceSim(state, seconds) {
  const steps = Math.round(seconds / CONFIG.fixedStep);
  for (let i = 0; i < steps; i++) stepGame(state, CONFIG.fixedStep);
}

// The staged shots. Each one plays the game for real, then freezes.
function stageShot(state, name) {
  const L = HOTSPOTS.lantern, C = HOTSPOTS.chest, K = HOTSPOTS.keeper, J = HOTSPOTS.jarPickup;
  if (name === 'cover') {
    // The market lit, the key earned, the chest still locked: all five
    // criterion-1 elements in one frame — scene, keeper, 3 glowing hotspots,
    // dialogue line, inventory strip with both objects.
    clickAt(state, J.cx, J.cy);            // take the jar of fireflies
    selectInventoryItem(state, 'jar');     // hold it up
    clickAt(state, L.cx, L.cy);            // light the lantern; Bimo gives the key
    advanceSim(state, 2.0);                // let the light settle and the stream finish
  } else if (name === 'dialogue') {
    // Bimo, asked for light: the keeper who remembers, before the lantern burns.
    clickAt(state, J.cx, J.cy);
    clickAt(state, K.cx, K.cy);
    state.hovered = 'keeper';
    state.mouseX = K.cx; state.mouseY = K.cy - 90;
    advanceSim(state, 0.5);
  } else if (name === 'puzzle') {
    // The moment of lighting: fireflies streaming jar -> lantern, glow half in.
    clickAt(state, J.cx, J.cy);
    selectInventoryItem(state, 'jar');
    clickAt(state, L.cx, L.cy);
    advanceSim(state, 1.0); // lantern igniting, fireflies still streaming in
  } else if (name === 'solved') {
    // The whole chain, to the ending: jar -> lantern -> key -> chest.
    clickAt(state, J.cx, J.cy);
    selectInventoryItem(state, 'jar');
    clickAt(state, L.cx, L.cy);
    advanceSim(state, 2.0);
    selectInventoryItem(state, 'key');
    clickAt(state, C.x + C.w / 2, C.y + C.h / 2);
    state.hovered = 'chest';
    state.mouseX = C.x + C.w / 2; state.mouseY = C.y + C.h + 30; // below the chest: clear of its label
    advanceSim(state, 0.5);
  }
  state.frozen = true; // hold this exact frame for the screenshot
  window.__shotReady = true;
}

// Play the full chain and report it, for the pre-submit playtest.
// Writes JSON into #playtest-report and the document title; never throws.
function runPlaytest(state) {
  const report = { pass: true, beats: [], checks: {} };
  function check(name, ok) {
    report.checks[name] = !!ok;
    if (!ok) report.pass = false;
  }
  try {
    const L = HOTSPOTS.lantern, C = HOTSPOTS.chest, K = HOTSPOTS.keeper, J = HOTSPOTS.jarPickup;
    clickAt(state, J.cx, J.cy);
    check('jarTaken', state.jarTaken);
    check('jarInInventory', state.inventory.includes('jar'));
    clickAt(state, K.cx, K.cy);
    check('metKeeper', state.metKeeper);
    check('keeperAsksForLight', state.dialogue.indexOf('Light my lantern') !== -1);
    check('lanternStillDark', !state.lanternLit);
    clickAt(state, C.x + C.w / 2, C.y + C.h / 2);
    check('chestLockedWithoutKey', !state.chestOpen);
    selectInventoryItem(state, 'jar');
    check('jarSelected', state.selectedItem === 'jar');
    clickAt(state, L.cx, L.cy);
    check('lanternLit', state.lanternLit);
    check('keyGiven', state.keyGiven);
    check('keyInInventory', state.inventory.includes('key'));
    advanceSim(state, 2.0);
    check('lightLevelFull', state.lightLevel > 0.95);
    check('streamFinished', state.streamTime < 0);
    selectInventoryItem(state, 'key');
    check('keySelected', state.selectedItem === 'key');
    clickAt(state, C.x + C.w / 2, C.y + C.h / 2);
    check('chestOpen', state.chestOpen);
    check('endingShown', state.ending);
    check('thankYouLine', state.dialogue.indexOf('brought back the light') !== -1);
    check('bothItemsHeld', state.inventory.length === 2);
    report.beats = state.played.slice();
    report.finalDialogue = state.dialogue;
  } catch (err) {
    report.pass = false;
    report.error = String(err && err.message || err);
  }
  const node = document.getElementById('playtest-report');
  if (node) node.textContent = JSON.stringify(report);
  document.title = report.pass ? 'PLAYTEST PASS' : 'PLAYTEST FAIL';
  window.__playtestDone = true;
  window.__playtestReport = report;
  try { console.log('[playtest] ' + JSON.stringify(report)); } catch (err) {}
  return report;
}

if (typeof module !== 'undefined') module.exports = { shotParams, stageShot, runPlaytest, advanceSim };
