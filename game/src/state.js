// state.js — the garden's live state and the rules that change it:
// planting, watering, compost, harvest, snails and the end of a day.

import { CROPS, stageOfPlot } from './crops.js';
import { seasonOfDay, rollWeather, SEASON_SPEED, DAYS_PER_YEAR } from './seasons.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;
export const HARVEST_GOAL = 12;
export const COMPOST_PRICE = 5;

export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 0, snail: false, compostToday: false };
}

export function newGameState() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    coins: 40,
    day: 1,
    weather: 'Sunny',
    plots,
    seeds: { radish: 3, carrot: 2, pumpkin: 1, sunflower: 1 },
    harvest: { radish: 0, carrot: 0, pumpkin: 0, sunflower: 0 },
    compost: 1,
    order: { needed: ['radish', 'carrot', 'pumpkin'], done: [] },
    goldenCan: false,
    earned: 0,
    harvested: 0,
    selected: 'radish',
    tool: 'seed',
    shopOpen: false,
    muted: false,
    message: 'Click a plot to plant  ·  Click a crop to water  ·  Enter: end day',
    summary: null,
    watering: false,
    wateringUntil: 0,
    droplets: [],
    hoverPlot: -1,
    mouseX: -1,
    mouseY: -1,
    night: false,
    flakes: [],
  };
}

/** Score: every coin ever earned plus every crop ever harvested. */
export function scoreOf(state) {
  return state.earned + state.harvested;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return 'occupied';
  const key = state.selected;
  if (state.seeds[key] <= 0) {
    state.message = `No ${CROPS[key].name} seeds left — buy more in the shop (B).`;
    return 'no-seed';
  }
  state.seeds[key] -= 1;
  plot.crop = key;
  plot.progress = 0;
  plot.moisture = 0;
  state.message = `Planted ${CROPS[key].name}. Water it so it grows by tomorrow.`;
  return 'planted';
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return 'empty';
  plot.moisture = 2;
  state.watering = true;
  state.wateringUntil = performance.now() + 700;
  spawnDroplets(state, index);
  state.message = `Watered the ${CROPS[plot.crop].name} — damp soil grows overnight.`;
  return 'watered';
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || stageOfPlot(plot) !== 3) return 'not-ready';
  const crop = CROPS[plot.crop];
  state.harvest[plot.crop] += 1;
  state.harvested += 1;
  state.coins += crop.sellPrice;
  state.earned += crop.sellPrice;
  state.message = `Harvested ${crop.name} — sold for ${crop.sellPrice} coins.`;
  // Season order: one of each listed crop before the season ends.
  if (state.order.needed.includes(plot.crop) && !state.order.done.includes(plot.crop)) {
    state.order.done.push(plot.crop);
    if (state.order.done.length === state.order.needed.length) {
      state.goldenCan = true;
      state.coins += 15;
      state.earned += 15;
      state.message = 'Season order complete! Golden Can earned + 15 coins.';
    }
  }
  state.plots[index] = emptyPlot();
  return 'harvested';
}

export function applyCompost(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return 'empty';
  if (plot.compostToday) {
    state.message = 'This plot already had compost today.';
    return 'used';
  }
  if (state.compost <= 0) {
    state.message = 'No compost left — buy some in the shop (B).';
    return 'none';
  }
  state.compost -= 1;
  plot.compostToday = true;
  plot.progress += 1;
  state.message = `Compost fed the ${CROPS[plot.crop].name} — +1 growth at once.`;
  return 'fed';
}

export function buySeed(state, key) {
  const crop = CROPS[key];
  if (state.coins < crop.seedPrice) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[key] += 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

export function buyCompost(state) {
  if (state.coins < COMPOST_PRICE) {
    state.message = `Not enough coins for compost (${COMPOST_PRICE}c).`;
    return false;
  }
  state.coins -= COMPOST_PRICE;
  state.compost += 1;
  state.message = `Bought compost for ${COMPOST_PRICE} coins. Click a crop to feed it.`;
  return true;
}

export function shooSnail(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.snail) return false;
  plot.snail = false;
  state.message = 'Shooed the snail away before it could nibble.';
  return true;
}

function spawnDroplets(state, index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  const baseX = 32 + col * 210 + 98;
  const baseY = 124 + row * 142 + 40;
  for (let i = 0; i < 10; i++) {
    state.droplets.push({
      x: baseX - 30 + Math.random() * 60,
      y: baseY - 14 - Math.random() * 10,
      vy: 2 + Math.random() * 2,
      life: 1,
    });
  }
}

function spawnSnails(state) {
  const planted = state.plots
    .map((plot, i) => ({ plot, i }))
    .filter(({ plot }) => plot.crop && !plot.snail);
  let count = 0;
  for (const { plot } of planted) {
    if (count >= 2) break;
    if (Math.random() < 0.22) {
      plot.snail = true;
      count++;
    }
  }
  return count;
}

/** End the day: grow watered crops, let leftover snails nibble, roll tomorrow. */
export function endDay(state) {
  const season = seasonOfDay(state.day);
  const oldSeasonName = season.name;
  const speed = SEASON_SPEED[season.name];
  let grew = 0;
  let eaten = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    const before = stageOfPlot(plot);
    if (plot.snail) {
      plot.progress = Math.max(0, plot.progress - crop.days / 4);
      plot.snail = false;
      eaten++;
    }
    if (plot.moisture > 0) {
      plot.progress += speed + (crop.favorite === season.name ? 1 : 0);
      plot.moisture -= 1;
      if (stageOfPlot(plot) > before) grew++;
    }
    plot.compostToday = false;
  }
  const yearDone = state.day >= DAYS_PER_YEAR;
  if (!yearDone) state.day += 1;
  // A new season starts a fresh season order.
  if (seasonOfDay(state.day).name !== oldSeasonName) state.order.done = [];
  state.weather = rollWeather();
  if (state.weather === 'Rainy') {
    for (const plot of state.plots) plot.moisture = 2;
  }
  const snails = spawnSnails(state);
  const nextSeason = seasonOfDay(state.day);
  const lines = [];
  if (grew > 0) lines.push(`${grew} crop${grew > 1 ? 's' : ''} grew a stage.`);
  if (eaten > 0) lines.push(`${eaten} snail${eaten > 1 ? 's' : ''} nibbled a crop back a stage.`);
  if (state.weather === 'Rainy') lines.push('Rain watered every bed for free.');
  if (snails > 0) lines.push(`${snails} snail${snails > 1 ? 's' : ''} crept onto the beds — click to shoo!`);
  if (lines.length === 0) lines.push('A quiet night. Watered beds will grow by morning.');
  state.summary = {
    title: yearDone ? 'Garden year complete!' : `Day ${state.day} — ${nextSeason.name}`,
    lines,
    weather: state.weather,
    yearDone,
  };
  state.message = 'Click a plot to plant  ·  Click a crop to water  ·  Enter: end day';
  return state.summary;
}
