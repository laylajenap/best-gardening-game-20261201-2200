# Sagebrush Seasons — a gardening game

[![Competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/laylajenap/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/laylajenap/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

**Sagebrush Seasons** is an original 2D gardening game, played in a desktop
browser from static files with no network requests. You are Sage, a gardener
with a watering can, tending 12 beds through a 28-day year of four seasons.
Plant seeds, keep the soil damp, shoo away snails, and sell your harvest —
but think about the season: every crop has a favourite season, and planting
at the right time is the difference between a sprout and a fortune.

## How to play

Serve the `game/` folder with any static HTTP server and open
`game/index.html` in desktop Chrome. No build step, no network, no files
outside `game/`.

- **Plant:** pick a seed from the inventory (click it, or press `1`–`4`),
  then click an empty bed.
- **Water:** click a planted crop (or hover it and press `Space`) to water it
  with the watering can. Crops only grow overnight if their soil was damp.
- **Harvest:** click a mature crop — it is sold at once for coins.
- **Compost:** buy compost in the shop and click a crop to feed it +1 growth
  instantly (once per bed per day).
- **Snails:** they creep onto planted beds overnight. Click a snail to shoo
  it away before the day ends, or it nibbles a crop back a stage.
- **Season order:** each season asks for one Radish, one Carrot and one
  Pumpkin — deliver all three before the season ends to earn the Golden
  Can (+15 coins). The order bar sits beside the gardener; a new season
  starts a fresh order.
- **End the day:** press `Enter` or click **End Day**. Rainy days water
  every bed for free.
- **Shop:** press `B` or click **Seed Shop** to buy seeds and compost.

## Crops

| Crop | Days to grow | Seed | Sells for | Favourite season |
| --- | --- | --- | --- | --- |
| Radish | 2 | 3c | 6c | Spring |
| Carrot | 3 | 4c | 9c | Summer |
| Pumpkin | 5 | 7c | 16c | Autumn |
| Sunflower | 7 | 10c | 22c | Summer |

## Seasons

A year is 28 days: Spring, Summer, Autumn, Winter, 7 days each. Growth runs
at 1.0x in Spring and Autumn, 1.25x in Summer and 0.5x in Winter. Planting in
a crop's favourite season adds +1 growth per day. The calendar strip at the
top always shows where you are in the year.

## Goal

Harvest 12 crops to become a **Master Gardener**. Your score is every coin
you ever earned plus every crop you ever harvested.

## Controls

- Mouse: plant, water, harvest, shoo snails, buy in the shop
- `1`–`4`: select a seed
- `Space`: water the bed under the mouse
- `Enter`: end the day
- `B`: open / close the seed shop
- `C`: pick up compost
- `M`: mute / unmute sound
- `Esc`: close the shop

## Screenshots

The four screenshots in `screenshots/` are renders of this game's own code:
Spring cover, a Summer harvest, the Autumn seed shop, and a Winter night.

## Files

- `game/index.html` — page shell (canvas 1280×720)
- `game/src/main.js` — bootstrap and game loop
- `game/src/state.js` — game state and rules (plant, water, harvest, days)
- `game/src/crops.js` — crop definitions, schedules and prices
- `game/src/seasons.js` — season calendar, growth speeds and weather
- `game/src/render.js` — all canvas drawing (beds, crops, gardener, HUD)
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — deterministic `?shot=1..4` presets for screenshots
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit

## License

MIT — see `LICENSE`.
