// input.js — mouse and keyboard: hover names the hotspot, clicks answer at once.
// Walking and using answer together: no waiting, no walking delay, ever.
'use strict';

// Canvas pixels -> game pixels (the canvas is 1280x720, CSS may scale it).
function toGamePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (CONFIG.width / rect.width),
    y: (clientY - rect.top) * (CONFIG.height / rect.height),
  };
}

// One real click at game coordinates, through the same path the autopilot uses.
function clickAt(state, x, y) {
  if (y >= CONFIG.inventoryY) {
    const slot = slotAt(x, y);
    if (slot) {
      const changed = selectInventoryItem(state, slot.item);
      if (changed) playSound('click');
      return changed;
    }
    return false;
  }
  const hotspot = hotspotAt(x, y, state);
  if (hotspot) return clickHotspot(state, hotspot);
  state.selectedItem = null; // clicking empty space puts the item away
  return false;
}

function hoverAt(state, canvas, x, y) {
  state.mouseX = x;
  state.mouseY = y;
  if (y >= CONFIG.inventoryY) {
    state.hovered = null;
    canvas.style.cursor = slotAt(x, y) ? 'pointer' : 'default';
    return;
  }
  state.hovered = hotspotAt(x, y, state);
  canvas.style.cursor = state.hovered ? 'pointer' : 'default';
}

function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', function (ev) {
    const p = toGamePoint(canvas, ev.clientX, ev.clientY);
    hoverAt(state, canvas, p.x, p.y);
  });
  canvas.addEventListener('mouseleave', function () {
    state.hovered = null;
    state.mouseX = -1;
    state.mouseY = -1;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', function (ev) {
    const p = toGamePoint(canvas, ev.clientX, ev.clientY);
    clickAt(state, p.x, p.y);
  });
  // Keyboard: 1 holds the jar, 2 holds the key, Esc puts it away.
  window.addEventListener('keydown', function (ev) {
    if (ev.key === '1') selectInventoryItem(state, 'jar');
    if (ev.key === '2') selectInventoryItem(state, 'key');
    if (ev.key === 'Escape') state.selectedItem = null;
  });
}

if (typeof module !== 'undefined') module.exports = { toGamePoint, clickAt, hoverAt, attachInput };
