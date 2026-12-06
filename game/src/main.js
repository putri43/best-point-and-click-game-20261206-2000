// main.js — the game loop: fixed timestep 1/60, seeded RNG, staged shots.
// The loop never waits on anything: a click answers in the same frame it lands.
'use strict';

let gameState = null;
let gameCanvas = null;
let gameCtx = null;

// One fixed step: time, then the timed bits (lantern glow, firefly stream).
function stepGame(state, dt) {
  state.time += dt;
  stepHotspots(state, dt);
}

function frameLoop(last) {
  requestAnimationFrame(function (now) {
    if (!gameState.frozen) {
      // Fixed-step accumulator: the same play, at the same speed, on any machine.
      let elapsed = (now - last) / 1000;
      if (elapsed > 0.25) elapsed = 0.25; // a hiccup never fast-forwards the game
      let acc = elapsed;
      while (acc >= CONFIG.fixedStep) {
        stepGame(gameState, CONFIG.fixedStep);
        acc -= CONFIG.fixedStep;
      }
    }
    renderGame(gameCtx, gameState);
    frameLoop(now);
  });
}

function startGame() {
  const params = shotParams();
  gameState = newGameState(params.seed);
  gameState.frozen = false;
  gameCanvas = document.getElementById('game');
  gameCtx = gameCanvas.getContext('2d');
  attachInput(gameCanvas, gameState);
  window.PasarMalam = {
    state: gameState,
    stepGame: stepGame,
    clickAt: clickAt,
    selectInventoryItem: selectInventoryItem,
    renderGame: renderGame,
  };
  if (params.playtest) {
    runPlaytest(gameState);
    renderGame(gameCtx, gameState);
    return;
  }
  if (params.shot) {
    stageShot(gameState, params.shot);
  }
  renderGame(gameCtx, gameState);
  requestAnimationFrame(function (now) { frameLoop(now); });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGame);
  } else {
    startGame();
  }
}

if (typeof module !== 'undefined') module.exports = { stepGame, startGame };
