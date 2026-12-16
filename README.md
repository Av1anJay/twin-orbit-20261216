# Twin Orbit — The Double Observatory

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Av1anJay/twin-orbit-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Av1anJay/twin-orbit-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Every observatory exists twice — an original and its twin — and something
always changes between the two. **Twin Orbit** is a spot-the-difference game
across eight hand-drawn (in code) astronomy scenes: a planetarium projecting
Saturn, a moonbase under Earthrise, an aurora research station at −12°, an
eclipse festival, an orbital station EVA, a desert radio array at dawn, a
launch pad at T-minus ten seconds, and a comet-watch cliff.

Each scene hides 10–11 planted differences: a ring of Saturn turning teal, an
airlock renumbered, a snowman's hat swapped, a countdown jumping from 00:10
to 00:01, a comet's tail turning amber…

## How to play

- Pick a difficulty — **Cadet** (6 differences), **Astronomer** (8),
  **Cosmologist** (10), or **Zen** (every difference, no clock) — then pick
  a scene card.
- Click a difference on **either** picture. A find rings it on both panels
  with a tick, bursts into sparks, and climbs a pentatonic chime as your
  streak multiplier grows (up to ×5).
- The big counter always tells you how many differences are still hiding,
  with a pip for each one.
- Wrong clicks cost 50 points and precious seconds, and reset your streak.
- **Hold** a panel to raise a brass magnifying loupe (it never spends a
  guess). Limited **hints** draw a dashed ring somewhere around a hiding
  difference. Pause, mute, and restart are always at hand.
- Clear a scene for a results card with stars, time and flawless bonuses;
  finish the tour for a summary. Best stars per scene are remembered.

Keyboard: `1–8` start a scene, `D` difficulty, arrows + `Enter` move and
click a crosshair, `H` hint, `P` pause, `M` mute, `R` restart, `Esc` back.

Add `?seed=N` to the URL for a reproducible set of differences.

## Running

Plain static files, no build step, no network, no assets — every scene is
canvas vector art and every sound is a WebAudio synth.

```sh
node serve.ts          # then open http://localhost:8080
```

To build the make.fun dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page (1280×720 canvas, CSS-scaled).
- `game/src/config.js` — layout constants and difficulties.
- `game/src/scenes-a.js`, `game/src/scenes-b.js` — the eight scenes and
  their planted differences.
- `game/src/draw.js` — shared canvas painting primitives.
- `game/src/world.js` — game state and rules.
- `game/src/render.js` — title screen, twin panels, HUD, loupe, cards.
- `game/src/input.js` — pointer (click vs. hold-to-magnify) and keyboard.
- `game/src/audio.js` — synthesized chimes, buzzes, and fanfares.
- `game/src/main.js` — boot, scaling, loop, `?shot=` screenshot staging.
- `screenshots/` — the four entry screenshots (cover first).
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — from the make.fun kit.
