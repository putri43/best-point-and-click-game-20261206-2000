// dialogue.js — every line the game speaks, chosen by what Bimo remembers.
// The keeper says one thing before the light, another after it, a third at the end.
'use strict';

const LINES = {
  // Opening line, always visible on the cover: the quest in one sentence.
  opening: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'No light, no market. Light my lantern and I’ll owe you the key.',
  },
  takeJar: {
    speaker: 'YOU',
    text: 'A jar of fireflies — still humming with light. This could wake a lantern.',
  },
  talkBeforeLight: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'No light, no market. Light my lantern and I’ll owe you the key.',
  },
  talkAfterLight: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'The light! You brought it back — take this brass key. The chest is yours.',
  },
  talkAtEnding: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'The last light of Pasar Malam burns again — because of you. Thank you, friend.',
  },
  lanternDark: {
    speaker: 'YOU',
    text: 'The big lantern is dark. The market closes when it goes out.',
  },
  lanternWrongItem: {
    speaker: 'YOU',
    text: 'The key doesn’t fit a lantern. It needs light, not metal.',
  },
  lanternNeedsJar: {
    speaker: 'YOU',
    text: 'Dark, and cold. Something that glows could wake it — the fireflies, maybe.',
  },
  lightTheLantern: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'The fireflies pour into the lantern — Pasar Malam wakes up!',
  },
  chestLocked: {
    speaker: 'YOU',
    text: 'Locked tight. The keeper has the key.',
  },
  chestNeedKeySelected: {
    speaker: 'YOU',
    text: 'The brass key in your pack should open it — click the key first.',
  },
  chestOpens: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'Inside: my last tin of tea, and a note — “For the one who brought back the light.”',
  },
  chestAlreadyOpen: {
    speaker: 'BIMO — LAMP-KEEPER',
    text: 'The tea is yours. Brew it when the night feels long.',
  },
  endingBanner: 'THE END — The Last Light of Pasar Malam',
};

// Say a line: set the dialogue panel and remember the beat.
function say(state, line) {
  state.speaker = line.speaker;
  state.dialogue = line.text;
  state.played.push(line.text);
}

// Bimo talks, and what he says depends on what the player has already done.
function talkToKeeper(state) {
  state.metKeeper = true;
  if (state.ending || state.chestOpen) {
    say(state, LINES.talkAtEnding);
  } else if (state.lanternLit) {
    say(state, LINES.talkAfterLight);
    handOverKey(state);
  } else {
    say(state, LINES.talkBeforeLight);
  }
}

// The keeper's side of the bargain: the brass key, given once, right after the light.
function handOverKey(state) {
  if (state.keyGiven) return;
  state.keyGiven = true;
  giveItem(state, 'key');
}

if (typeof module !== 'undefined') module.exports = { LINES, say, talkToKeeper, handOverKey };
