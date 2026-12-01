// shots.js — deterministic starting states for the four screenshots,
// reached with ?shot=1..4. Without the query the game starts fresh on
// day 1 of Spring. Every preset shows all four required elements:
// beds at several growth stages, the watering can in the gardener's
// hand, the seed and harvest inventories, and the season calendar.

import { emptyPlot } from './state.js';

function setPlot(state, index, crop, progress, moisture, snail = false) {
  state.plots[index] = {
    crop,
    progress,
    moisture,
    snail,
    compostToday: false,
  };
}

function clearPlots(state) {
  for (let i = 0; i < state.plots.length; i++) state.plots[i] = emptyPlot();
}

/** Apply screenshot preset n (1..4) to a fresh state. */
export function applyShot(state, n) {
  clearPlots(state);
  state.shopOpen = false;
  state.night = false;
  state.watering = true;
  state.wateringUntil = performance.now() + 60000;
  state.flakes = [];
  for (let i = 0; i < 40; i++) {
    state.flakes.push({
      x: (i * 137) % 1280,
      y: (i * 89) % 720,
      r: 1 + (i % 3),
      speed: 0.6 + (i % 4) * 0.3,
      phase: i * 0.7,
    });
  }

  if (n === 1) {
    // Cover: a bright Spring morning, beds at every stage.
    state.day = 3;
    state.weather = 'Sunny';
    state.coins = 58;
    state.seeds = { radish: 4, carrot: 3, pumpkin: 2, sunflower: 2 };
    state.harvest = { radish: 2, carrot: 1, pumpkin: 0, sunflower: 0 };
    state.earned = 21;
    state.harvested = 3;
    setPlot(state, 0, 'radish', 2, 2);
    setPlot(state, 1, 'carrot', 1.5, 2);
    setPlot(state, 2, 'pumpkin', 0.6, 1);
    setPlot(state, 3, 'sunflower', 0, 1);
    setPlot(state, 4, 'carrot', 3, 2);
    setPlot(state, 5, 'radish', 0.4, 0);
    setPlot(state, 6, 'sunflower', 2.2, 2);
    setPlot(state, 7, 'pumpkin', 2.4, 1);
    setPlot(state, 8, 'radish', 1.1, 2);
    setPlot(state, 9, 'carrot', 0.5, 0);
    setPlot(state, 10, 'pumpkin', 4.1, 2);
    // plot 11 stays empty so the "plant here" hint shows.
    state.order.done = ['radish'];
    state.message = 'Spring morning — beds at every stage. Click a plot to plant.';
  } else if (n === 2) {
    // Summer: mature crops ready to harvest, a full harvest basket.
    state.day = 10;
    state.weather = 'Sunny';
    state.coins = 124;
    state.seeds = { radish: 2, carrot: 2, pumpkin: 1, sunflower: 1 };
    state.harvest = { radish: 6, carrot: 4, pumpkin: 2, sunflower: 1 };
    state.earned = 108;
    state.harvested = 13;
    setPlot(state, 0, 'sunflower', 7, 2);
    setPlot(state, 1, 'pumpkin', 5, 2);
    setPlot(state, 2, 'carrot', 3, 1);
    setPlot(state, 3, 'radish', 2, 2);
    setPlot(state, 4, 'sunflower', 5.2, 2);
    setPlot(state, 5, 'pumpkin', 3.4, 1);
    setPlot(state, 6, 'carrot', 3, 2);
    setPlot(state, 7, 'radish', 2, 1);
    setPlot(state, 8, 'sunflower', 7, 2);
    setPlot(state, 9, 'carrot', 1.8, 2);
    setPlot(state, 10, 'pumpkin', 5, 0);
    setPlot(state, 11, 'radish', 0.8, 1);
    state.order.done = ['radish', 'carrot', 'pumpkin'];
    state.goldenCan = true;
    state.message = 'High Summer — golden HARVEST! tags everywhere. Click a mature crop.';
  } else if (n === 3) {
    // Autumn: the seed shop open beside the gardener, beds still growing.
    state.day = 17;
    state.weather = 'Cloudy';
    state.coins = 86;
    state.seeds = { radish: 1, carrot: 2, pumpkin: 3, sunflower: 0 };
    state.harvest = { radish: 4, carrot: 3, pumpkin: 1, sunflower: 2 };
    state.earned = 74;
    state.harvested = 10;
    state.shopOpen = true;
    setPlot(state, 0, 'pumpkin', 5, 1);
    setPlot(state, 1, 'pumpkin', 2.6, 2);
    setPlot(state, 2, 'carrot', 3, 2);
    setPlot(state, 3, 'sunflower', 6.1, 1);
    setPlot(state, 4, 'radish', 2, 2);
    setPlot(state, 5, 'pumpkin', 1.2, 0);
    setPlot(state, 6, 'carrot', 1.4, 1);
    setPlot(state, 7, 'sunflower', 3.3, 2);
    setPlot(state, 8, 'radish', 0.5, 1);
    setPlot(state, 9, 'pumpkin', 4.4, 2);
    setPlot(state, 10, 'carrot', 2.2, 0);
    setPlot(state, 11, 'sunflower', 0, 1);
    state.order.done = ['radish', 'carrot'];
    state.message = 'Autumn — pumpkins love this season. The seed shop is open (B).';
  } else {
    // Winter night: snow, early-stage beds, a quiet garden under the moon.
    state.day = 24;
    state.weather = 'Cloudy';
    state.coins = 41;
    state.night = true;
    state.seeds = { radish: 5, carrot: 4, pumpkin: 2, sunflower: 1 };
    state.harvest = { radish: 8, carrot: 6, pumpkin: 3, sunflower: 2 };
    state.earned = 132;
    state.harvested = 19;
    setPlot(state, 0, 'radish', 0.4, 1);
    setPlot(state, 1, 'carrot', 1.1, 0);
    setPlot(state, 2, 'pumpkin', 0.8, 1);
    setPlot(state, 3, 'sunflower', 1.5, 2);
    setPlot(state, 4, 'radish', 2, 2);
    setPlot(state, 5, 'carrot', 0.3, 1);
    setPlot(state, 6, 'pumpkin', 2.2, 0);
    setPlot(state, 7, 'sunflower', 0.6, 1);
    setPlot(state, 8, 'carrot', 3, 2);
    setPlot(state, 9, 'radish', 1.2, 0);
    setPlot(state, 10, 'pumpkin', 3.6, 1);
    setPlot(state, 11, 'carrot', 2.1, 2);
    state.order.done = [];
    state.message = 'Winter night — growth is slow, but the garden never sleeps.';
  }
}
