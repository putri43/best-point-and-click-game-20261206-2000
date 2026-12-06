// hotspots.js — the three labelled hotspots plus the jar pickup, and what each click does.
// The puzzle chain is story-solved: fireflies -> lantern (light), brass key -> chest (ending).
'use strict';

// Which hotspot (if any) holds this point. The jar pickup is tested first: it sits
// in front of the stall, and it is gone once taken.
function hotspotAt(x, y, state) {
  if (!state.jarTaken) {
    const j = HOTSPOTS.jarPickup;
    const dx = x - j.cx, dy = y - j.cy;
    if (dx * dx + dy * dy <= j.r * j.r) return 'jarPickup';
  }
  for (const id of ['lantern', 'chest', 'keeper']) {
    const h = HOTSPOTS[id];
    if (h.kind === 'ellipse') {
      const dx = (x - h.cx) / h.rx, dy = (y - h.cy) / h.ry;
      if (dx * dx + dy * dy <= 1) return id;
    } else {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
    }
  }
  return null;
}

// The verb the cursor names over a hotspot, given what the player is holding.
function verbFor(state, hotspotId) {
  if (hotspotId === 'jarPickup') return 'Take it';
  if (hotspotId === 'keeper') return 'Talk';
  if (hotspotId === 'lantern') return state.selectedItem === 'jar' ? 'Light it with fireflies' : 'Look';
  if (hotspotId === 'chest') {
    if (state.chestOpen) return 'Look inside';
    return state.selectedItem === 'key' ? 'Unlock it' : 'Look';
  }
  return 'Look';
}

// One click on a hotspot, through the same path the mouse and the autopilot share.
function clickHotspot(state, hotspotId) {
  if (hotspotId === 'jarPickup') return takeJar(state);
  if (hotspotId === 'keeper') return talkToKeeper(state);
  if (hotspotId === 'lantern') return clickLantern(state);
  if (hotspotId === 'chest') return clickChest(state);
  return false;
}

function takeJar(state) {
  if (state.jarTaken) return false;
  state.jarTaken = true;
  giveItem(state, 'jar');
  say(state, LINES.takeJar);
  playSound('pickup');
  return true;
}

function clickLantern(state) {
  if (state.lanternLit) {
    say(state, { speaker: 'BIMO — LAMP-KEEPER', text: 'It burns bright now. The whole market can see by it.' });
    return true;
  }
  if (state.selectedItem === 'jar') {
    state.lanternLit = true;
    state.lightTarget = 1;
    state.streamTime = 0; // fireflies stream from the jar to the lantern
    state.selectedItem = null;
    say(state, LINES.lightTheLantern);
    playSound('success');
    // The keeper keeps his word at once: the key is yours.
    handOverKey(state);
    return true;
  }
  if (state.selectedItem === 'key') {
    say(state, LINES.lanternWrongItem);
    playSound('error');
    return true;
  }
  say(state, state.jarTaken ? LINES.lanternNeedsJar : LINES.lanternDark);
  return true;
}

function clickChest(state) {
  if (state.chestOpen) {
    say(state, LINES.chestAlreadyOpen);
    return true;
  }
  if (!state.keyGiven) {
    say(state, LINES.chestLocked);
    playSound('error');
    return true;
  }
  if (state.selectedItem !== 'key') {
    say(state, LINES.chestNeedKeySelected);
    return true;
  }
  state.chestOpen = true;
  state.ending = true;
  state.selectedItem = null;
  say(state, LINES.chestOpens);
  playSound('success');
  return true;
}

// Advance the timed bits: the lantern's glow ramping in over the same 1.6 s
// the fireflies take to stream in, so a mid-lighting frame reads as mid-lighting.
function stepHotspots(state, dt) {
  if (state.lightTarget > state.lightLevel) {
    state.lightLevel = Math.min(state.lightTarget, state.lightLevel + dt / 1.6);
  } else if (state.lightTarget < state.lightLevel) {
    state.lightLevel = Math.max(state.lightTarget, state.lightLevel - dt / 1.6);
  }
  if (state.streamTime >= 0) {
    state.streamTime += dt;
    if (state.streamTime > 1.6) state.streamTime = -1;
  }
}

if (typeof module !== 'undefined') module.exports = { hotspotAt, verbFor, clickHotspot, stepHotspots };
