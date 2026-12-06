// inventory.js — the inventory strip: two objects, drawn and labelled, click to select.
// Click an item to hold it, then click a hotspot to use it there. Click again to put it away.
'use strict';

// Which slot (if any) holds this point.
function slotAt(x, y) {
  for (let i = 0; i < INVENTORY_SLOTS.length; i++) {
    const s = INVENTORY_SLOTS[i];
    if (x >= s.x && x <= s.x + s.size && y >= s.y && y <= s.y + s.size) return s;
  }
  return null;
}

// Toggle-select an item: a selected item is held up to the next hotspot clicked.
function selectInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) return false;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return true;
}

// The jar the player holds: full of fireflies, or spent after lighting the lantern.
function jarGlow(state) {
  return state.lanternLit ? 0.25 : 1;
}

if (typeof module !== 'undefined') module.exports = { slotAt, selectInventoryItem, jarGlow };
