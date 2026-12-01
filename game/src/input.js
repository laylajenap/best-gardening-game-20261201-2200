// input.js — mouse and keyboard for Sagebrush Seasons. Clicks are
// resolved against the same rects render.js draws, so what you see is
// what you can click.

import { CROP_LIST, stageOfPlot } from './crops.js';
import {
  plotRect,
  seedSlotRect,
  HARVEST_RECT,
  SHOP_BUTTON,
  COMPOST_BUTTON,
  END_DAY_BUTTON,
  MUTE_BUTTON,
  shopRowRect,
} from './render.js';
import {
  PLOT_COUNT,
  plantSeed,
  waterPlot,
  harvestPlot,
  applyCompost,
  buySeed,
  buyCompost,
  shooSnail,
  endDay,
} from './state.js';
import { playSound, ensureAudio } from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function capitalise(word) {
  return word[0].toUpperCase() + word.slice(1);
}

/** One click on a plot: shoo a snail, plant, water, compost or harvest. */
export function clickPlot(state, i) {
  const plot = state.plots[i];
  if (!plot) return;
  if (plot.snail) {
    shooSnail(state, i);
    playSound('click', state.muted);
    return;
  }
  if (!plot.crop) {
    if (state.tool === 'seed') {
      const result = plantSeed(state, i);
      playSound(result === 'planted' ? 'plant' : 'error', state.muted);
    } else {
      state.message = 'Nothing planted here yet — pick a seed first.';
      playSound('error', state.muted);
    }
    return;
  }
  if (state.tool === 'compost') {
    const result = applyCompost(state, i);
    playSound(result === 'fed' ? 'plant' : 'error', state.muted);
    state.tool = 'seed';
    return;
  }
  // A mature crop is harvested on click; a younger one gets watered.
  if (stageOfPlot(plot) === 3) {
    const result = harvestPlot(state, i);
    if (result === 'harvested') {
      playSound('harvest', state.muted);
      playSound('coin', state.muted);
    } else {
      playSound('error', state.muted);
    }
    return;
  }
  const result = waterPlot(state, i);
  playSound(result === 'watered' ? 'water' : 'error', state.muted);
}

export function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.mouseX = p.x;
    state.mouseY = p.y;
    state.hoverPlot = -1;
    for (let i = 0; i < PLOT_COUNT; i++) {
      if (inside(p.x, p.y, plotRect(i))) {
        state.hoverPlot = i;
        break;
      }
    }
  });

  canvas.addEventListener('click', (event) => {
    ensureAudio();
    const p = canvasPoint(canvas, event);
    // A day summary is up: any click continues to the new day.
    if (state.summary) {
      state.summary = null;
      playSound('day', state.muted);
      return;
    }
    if (inside(p.x, p.y, MUTE_BUTTON)) {
      state.muted = !state.muted;
      state.message = state.muted ? 'Sound off (M to unmute).' : 'Sound on.';
      return;
    }
    if (inside(p.x, p.y, END_DAY_BUTTON)) {
      endDay(state);
      playSound('day', state.muted);
      return;
    }
    if (state.shopOpen) {
      for (let i = 0; i < 5; i++) {
        if (inside(p.x, p.y, shopRowRect(i))) {
          if (i < 4) {
            const ok = buySeed(state, CROP_LIST[i]);
            if (ok) {
              state.selected = CROP_LIST[i];
              state.tool = 'seed';
              playSound('coin', state.muted);
            } else {
              playSound('error', state.muted);
            }
          } else {
            const ok = buyCompost(state);
            playSound(ok ? 'coin' : 'error', state.muted);
          }
          return;
        }
      }
    }
    for (let i = 0; i < PLOT_COUNT; i++) {
      if (inside(p.x, p.y, plotRect(i))) {
        clickPlot(state, i);
        return;
      }
    }
    for (let i = 0; i < 4; i++) {
      if (inside(p.x, p.y, seedSlotRect(i))) {
        state.selected = CROP_LIST[i];
        state.tool = 'seed';
        state.message = `${capitalise(CROP_LIST[i])} seeds selected — click an empty bed.`;
        playSound('click', state.muted);
        return;
      }
    }
    if (inside(p.x, p.y, SHOP_BUTTON)) {
      state.shopOpen = !state.shopOpen;
      playSound('click', state.muted);
      return;
    }
    if (inside(p.x, p.y, COMPOST_BUTTON)) {
      if (state.compost > 0) {
        state.tool = 'compost';
        state.message = 'Compost selected — click a crop to feed it (+1 growth).';
      } else {
        state.message = 'No compost left — buy some in the shop (B).';
        playSound('error', state.muted);
      }
      return;
    }
    void HARVEST_RECT;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (state.summary) {
      if (key === 'enter' || key === ' ' || key === 'escape') {
        state.summary = null;
        playSound('day', state.muted);
      }
      return;
    }
    if (key >= '1' && key <= '4') {
      state.selected = CROP_LIST[Number(key) - 1];
      state.tool = 'seed';
      state.message = `${capitalise(state.selected)} seeds selected — click an empty bed.`;
      playSound('click', state.muted);
    } else if (key === 'b') {
      state.shopOpen = !state.shopOpen;
      playSound('click', state.muted);
    } else if (key === 'c') {
      if (state.compost > 0) {
        state.tool = 'compost';
        state.message = 'Compost selected — click a crop to feed it (+1 growth).';
      } else {
        state.message = 'No compost left — buy some in the shop (B).';
      }
    } else if (key === 'm') {
      state.muted = !state.muted;
      state.message = state.muted ? 'Sound off (M to unmute).' : 'Sound on.';
    } else if (key === 'enter') {
      endDay(state);
      playSound('day', state.muted);
    } else if (key === ' ') {
      event.preventDefault();
      if (state.hoverPlot >= 0) clickPlot(state, state.hoverPlot);
    } else if (key === 'escape') {
      state.shopOpen = false;
    }
  });
}
