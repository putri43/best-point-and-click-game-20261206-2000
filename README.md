[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/putri43/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/putri43/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Pasar Malam

A complete point-and-click game for [make.fun's best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). One painted night-market scene, one quest: light the big lantern, earn the brass key, open the spice chest.

## The game

A night-market stall at closing time. The lamp-keeper, Bimo, remembers everything you do: he asks for light before the lantern burns, hands you his brass key after it, and thanks you once the chest is open. The puzzle chain is solved from the story, not by combining everything with everything — fireflies wake the lantern, the key opens the chest.

- **Painted scene** — night market under paper lanterns, drawn entirely in canvas code.
- **Character** — Bimo, the lamp-keeper: round body, wide straw hat, apron, unlit wick.
- **Three hotspots** — the big lantern, the locked spice chest, and Bimo himself. Each glows gold, carries a label, and the cursor names what it answers.
- **Dialogue** — Bimo's line is always on screen, and it changes with what you have done.
- **Inventory** — a strip with two objects: the Jar of Fireflies and the Brass Key. Click one to hold it, then click a hotspot to use it there.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080). No network, no build step, no installs. Click the jar on the counter, talk to Bimo, use the fireflies on the lantern, then use the key on the chest.

## Layout

- `game/index.html` — canvas + layout
- `game/src/config.js` — scene data: hotspot shapes, dialogue positions, items
- `game/src/state.js` — game state + NPC memory flags
- `game/src/hotspots.js` — hotspot hit-testing, click and use-item logic
- `game/src/dialogue.js` — dialogue lines by memory state
- `game/src/inventory.js` — inventory strip + item state
- `game/src/render.js` — canvas painting: scene, character, lantern light
- `game/src/input.js` — mouse/keyboard, cursor naming
- `game/src/audio.js` — WebAudio blips, generated, no files
- `game/src/shots.js` — staging: named scenes for screenshots, real play path
- `game/src/random.js` — seeded RNG
- `game/src/main.js` — game loop, fixed timestep 1/60

Screenshots are staged renders of the game's own code: `shots.json` names four shots (`cover`, `dialogue`, `puzzle`, `solved`), each reached by the autopilot clicking the real hotspots.

## License

MIT — see [LICENSE](LICENSE).
