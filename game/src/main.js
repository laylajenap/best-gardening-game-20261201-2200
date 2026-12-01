// main.js — bootstrap and game loop for Sagebrush Seasons. Creates the
// fresh state, applies a screenshot preset when ?shot=N is present,
// wires input, and redraws the canvas every animation frame.

import { newGameState } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

const state = newGameState();

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot'));
if (shot >= 1 && shot <= 4) applyShot(state, shot);

attachInput(canvas, state);

function frame(now) {
  drawGame(ctx, state, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
