// audio.js — tiny WebAudio blips, generated in code. No sound files, no network.
// Every sound is guarded: a headless browser or a denied context must never break play.
'use strict';

let audioContext = null;

function getAudioContext() {
  if (audioContext) return audioContext;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioContext = new AC();
  } catch (err) {
    audioContext = null;
  }
  return audioContext;
}

function blip(freq, dur, type, gain) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (err) {
    // Silence is fine; the game never depends on sound.
  }
}

// Named sounds, one per story beat.
function playSound(name) {
  if (name === 'pickup') {
    blip(660, 0.12, 'sine', 0.09);
    setTimeout(function () { blip(880, 0.14, 'sine', 0.09); }, 90);
  } else if (name === 'success') {
    blip(523, 0.14, 'triangle', 0.09);
    setTimeout(function () { blip(659, 0.14, 'triangle', 0.09); }, 110);
    setTimeout(function () { blip(784, 0.22, 'triangle', 0.10); }, 220);
  } else if (name === 'error') {
    blip(180, 0.16, 'square', 0.04);
  } else if (name === 'click') {
    blip(440, 0.06, 'sine', 0.05);
  }
}

if (typeof module !== 'undefined') module.exports = { playSound, blip };
