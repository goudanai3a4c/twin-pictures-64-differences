# twin-pictures-64-differences

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/goudanai3a4c/twin-pictures-64-differences/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/goudanai3a4c/twin-pictures-64-differences/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Pictures — 64 Differences in 8 Pairs of Pictures**: a complete spot-the-difference game that plays offline in a desktop browser from its own files, entered in the make.fun contest [best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400). Eight hand-painted scenes — a harbor at dawn, a mountain cabin, a market street, a greenhouse, a train station, a bakery, a summer beach and an old library — are each shown twice, side by side, with exactly **8 planted differences per pair, 64 in all**: colours swap, objects vanish or appear, flags flip, clocks tell a new time, signs change their numbers.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network requests: `game/index.html` plus its ES modules are the whole game.

## How it plays

- **Two pictures, one truth** — click a difference on *either* picture and a numbered green ring marks it on *both*. The big counter at the top always says how many are still hiding (`6 LEFT`), with a row of progress dots under it.
- **Scoring with teeth** — a find is +100, a wrong click is −25 (red cross, the picture shakes), and each picture allows 3 hints at −50 each: a pulsing golden ring circles one of the differences still hiding.
- **Timed and starred** — every picture is timed; finishing one earns 1–3 stars based on misses, hints and time, unlocks the next picture, and recaps the eight changes you found. Solve all eight for the grand summary: final score, total time, stars out of 24.
- **Keyboard fully supported** — arrows/WASD move a crosshair, Tab (or Q/E) switches it between the pictures, Space/Enter marks a spot, H asks for a hint, P pauses, R restarts the picture, M mutes. Unlocked pictures can be replayed from the level buttons.
- **All original, all code** — every scene is painted with canvas shapes (buildings, people, animals, signs, plants), decorative scatter is seeded so the twins can never drift apart outside the eight planted changes, and every sound is synthesized with WebAudio. No images, no fonts, no libraries.

## Layout

- `game/` — the playable game, static files only: `index.html` plus `src/` (config, seeded random, the eight scenes, rendering, input, sound, screenshot states, game rules).
- `screenshots/` — four real renders of the game code: Harbor Dawn mid-hunt, Market Street with a hint ring, Summer Beach, and the Old Library solved under the grand summary.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the kit's `buildDossier`.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
